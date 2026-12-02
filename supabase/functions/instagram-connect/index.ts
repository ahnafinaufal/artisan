import { adminClient, hashState, instagramProfile, isUuid, requiredEnv } from "../_shared/instagram.ts";

const allowedOrigin = (() => {
  try { return new URL(requiredEnv("INSTAGRAM_APP_URL")).origin; } catch { return ""; }
})();

const corsHeaders = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
  "Cache-Control": "no-store",
};

function json(data: Record<string, unknown>, status = 200) {
  return Response.json(data, { status, headers: corsHeaders });
}

async function markReconnect(admin: ReturnType<typeof adminClient>, accountId: string) {
  await admin.from("instagram_accounts").update({ status: "needs_reconnect", checked_at: new Date().toISOString() }).eq("id", accountId);
  return json({ status: "needs_reconnect" });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Metode tidak didukung." }, 405);

  try {
    const jwt = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
    if (!jwt) return json({ error: "Silakan masuk terlebih dahulu." }, 401);
    const admin = adminClient();
    const { data: userData, error: userError } = await admin.auth.getUser(jwt);
    if (userError || !userData.user) return json({ error: "Sesi tidak valid." }, 401);

    const { data: profile, error: profileError } = await admin.from("profiles")
      .select("id,role").eq("auth_user_id", userData.user.id).eq("is_active", true).single();
    if (profileError || !profile) return json({ error: "Profil aktif tidak ditemukan." }, 403);
    if (profile.role !== "Planner" && profile.role !== "Approver") {
      return json({ error: "Hanya Planner atau Approver yang dapat mengelola koneksi." }, 403);
    }

    const body = await request.json();
    if (body?.action === "start") {
      const appId = requiredEnv("INSTAGRAM_APP_ID");
      const redirectUri = requiredEnv("INSTAGRAM_REDIRECT_URI");
      requiredEnv("INSTAGRAM_APP_SECRET");
      if (!isUuid(body.brandId)) return json({ error: "Brand tidak valid." }, 400);
      const { data: brand } = await admin.from("brands").select("id").eq("id", body.brandId).eq("is_active", true).maybeSingle();
      if (!brand) return json({ error: "Brand tidak tersedia." }, 404);

      const stateBytes = crypto.getRandomValues(new Uint8Array(32));
      const state = Array.from(stateBytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
      const stateHash = await hashState(state);
      const { error } = await admin.from("instagram_oauth_states").insert({
        state_hash: stateHash,
        brand_id: brand.id,
        profile_id: profile.id,
        expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      });
      if (error) throw error;

      const configId = Deno.env.get("INSTAGRAM_CONFIG_ID");
      if (configId) {
        const url = new URL("https://www.facebook.com/dialog/oauth");
        url.searchParams.set("client_id", appId);
        url.searchParams.set("config_id", configId);
        url.searchParams.set("override_default_response_type", "true");
        url.searchParams.set("redirect_uri", redirectUri);
        url.searchParams.set("response_type", "code");
        url.searchParams.set("prompt", "login");
        url.searchParams.set("state", state);
        return json({ authorizationUrl: url.toString() });
      }

      const url = new URL("https://www.instagram.com/oauth/authorize");
      url.searchParams.set("client_id", appId);
      url.searchParams.set("redirect_uri", redirectUri);
      url.searchParams.set("response_type", "code");
      url.searchParams.set("scope", "instagram_business_basic");
      url.searchParams.set("state", state);
      return json({ authorizationUrl: url.toString() });
    }

    if (body?.action === "disconnect") {
      if (!isUuid(body.accountId)) return json({ error: "Akun tidak valid." }, 400);
      const { data, error } = await admin.from("instagram_accounts")
        .delete().eq("id", body.accountId).select("id").maybeSingle();
      if (error) throw error;
      return data ? json({ ok: true }) : json({ error: "Akun tidak ditemukan." }, 404);
    }

    if (body?.action === "check") {
      if (!isUuid(body.accountId)) return json({ error: "Akun tidak valid." }, 400);
      const { data: account } = await admin.from("instagram_accounts")
        .select("id,instagram_user_id,token_expires_at").eq("id", body.accountId).maybeSingle();
      if (!account) return json({ error: "Akun tidak ditemukan." }, 404);
      const { data: tokenRow } = await admin.from("instagram_account_tokens")
        .select("access_token,issued_at").eq("account_id", account.id).maybeSingle();
      if (!tokenRow || new Date(account.token_expires_at).getTime() <= Date.now()) return markReconnect(admin, account.id);

      try {
        let accessToken = tokenRow.access_token;
        let expiresAt = account.token_expires_at;
        const msRemaining = new Date(expiresAt).getTime() - Date.now();
        const msSinceIssued = Date.now() - new Date(tokenRow.issued_at).getTime();
        if (msRemaining < 7 * 24 * 60 * 60 * 1000 && msSinceIssued > 24 * 60 * 60 * 1000) {
          const refreshUrl = new URL("https://graph.instagram.com/refresh_access_token");
          refreshUrl.searchParams.set("grant_type", "ig_refresh_token");
          refreshUrl.searchParams.set("access_token", accessToken);
          const refreshResponse = await fetch(refreshUrl);
          if (!refreshResponse.ok) throw new Error("Token tidak dapat diperbarui.");
          const refreshData = await refreshResponse.json();
          if (!refreshData.access_token || !refreshData.expires_in) throw new Error("Respons token tidak lengkap.");
          accessToken = refreshData.access_token;
          expiresAt = new Date(Date.now() + Number(refreshData.expires_in) * 1000).toISOString();
          const { error: tokenError } = await admin.from("instagram_account_tokens")
            .update({ access_token: accessToken, issued_at: new Date().toISOString() }).eq("account_id", account.id);
          if (tokenError) throw tokenError;
        }

        const current = await instagramProfile(accessToken);
        if (current.userId !== account.instagram_user_id) return markReconnect(admin, account.id);
        const { error: updateError } = await admin.from("instagram_accounts").update({
          username: current.username,
          account_type: current.accountType,
          profile_picture_url: current.pictureUrl,
          checked_at: new Date().toISOString(),
          token_expires_at: expiresAt,
          status: "connected",
        }).eq("id", account.id);
        if (updateError) throw updateError;
        return json({ status: "connected" });
      } catch {
        return markReconnect(admin, account.id);
      }
    }

    return json({ error: "Aksi tidak dikenal." }, 400);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Koneksi Instagram gagal.";
    return json({ error: message.startsWith("Konfigurasi ") ? message : "Permintaan tidak dapat diproses." }, 500);
  }
});
