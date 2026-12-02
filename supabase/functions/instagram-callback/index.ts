import { adminClient, appReturnUrl, hashState, instagramProfile, requiredEnv } from "../_shared/instagram.ts";

function redirect(result: "connected" | "cancelled" | "failed" | "expired" | "conflict") {
  return new Response(null, {
    status: 303,
    headers: {
      Location: appReturnUrl(result),
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}

Deno.serve(async (request) => {
  if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });
  try {
    const callback = new URL(request.url);
    const state = callback.searchParams.get("state");
    if (!state || !/^[0-9a-f]{64}$/i.test(state)) return redirect("expired");

    const admin = adminClient();
    const { data: pending, error: stateError } = await admin.from("instagram_oauth_states")
      .delete().eq("state_hash", await hashState(state))
      .select("brand_id,profile_id,expires_at").maybeSingle();
    if (stateError || !pending || new Date(pending.expires_at).getTime() <= Date.now()) return redirect("expired");
    if (callback.searchParams.get("error") === "access_denied") return redirect("cancelled");

    const code = callback.searchParams.get("code");
    if (!code) return redirect("failed");
    const [{ data: profile }, { data: brand }] = await Promise.all([
      admin.from("profiles").select("id,role").eq("id", pending.profile_id).eq("is_active", true).maybeSingle(),
      admin.from("brands").select("id").eq("id", pending.brand_id).eq("is_active", true).maybeSingle(),
    ]);
    if (!profile || !brand || (profile.role !== "Planner" && profile.role !== "Approver")) return redirect("failed");

    const appId = requiredEnv("INSTAGRAM_APP_ID");
    const appSecret = requiredEnv("INSTAGRAM_APP_SECRET");
    const redirectUri = requiredEnv("INSTAGRAM_REDIRECT_URI");
    const configId = Deno.env.get("INSTAGRAM_CONFIG_ID");

    let accessToken = "";
    let expiresInSeconds = 60 * 24 * 60 * 60;
    let account: {
      userId: string;
      username: string;
      accountType: string | null;
      pictureUrl: string | null;
    };

    if (configId) {
      // Instagram API with Unified Login (Facebook Login for Business)
      const tokenUrl = new URL("https://graph.facebook.com/v27.0/oauth/access_token");
      tokenUrl.searchParams.set("client_id", appId);
      tokenUrl.searchParams.set("client_secret", appSecret);
      tokenUrl.searchParams.set("redirect_uri", redirectUri);
      tokenUrl.searchParams.set("code", code);
      const tokenResponse = await fetch(tokenUrl);
      if (!tokenResponse.ok) {
        console.error("[instagram-callback] unified token exchange failed:", tokenResponse.status, await tokenResponse.text());
        return redirect("failed");
      }
      const tokenData = await tokenResponse.json();
      if (!tokenData?.access_token) return redirect("failed");
      accessToken = String(tokenData.access_token);
      if (Number.isFinite(Number(tokenData.expires_in)) && Number(tokenData.expires_in) > 0) {
        expiresInSeconds = Number(tokenData.expires_in);
      }

      const igUrl = new URL("https://graph.facebook.com/v27.0/me/assigned_instagram_accounts");
      igUrl.searchParams.set("fields", "id,username,profile_picture_url");
      igUrl.searchParams.set("access_token", accessToken);
      const igResponse = await fetch(igUrl);
      if (!igResponse.ok) {
        console.error("[instagram-callback] assigned_instagram_accounts failed:", igResponse.status, await igResponse.text());
        return redirect("failed");
      }
      const igData = await igResponse.json();
      const firstAccount = Array.isArray(igData?.data) ? igData.data[0] : null;
      if (!firstAccount?.id || !firstAccount?.username) {
        console.error("[instagram-callback] no assigned instagram account returned:", igData);
        return redirect("failed");
      }
      account = {
        userId: String(firstAccount.id),
        username: String(firstAccount.username),
        accountType: "BUSINESS",
        pictureUrl: firstAccount.profile_picture_url ? String(firstAccount.profile_picture_url) : null,
      };
    } else {
      // Instagram API with Instagram Login
      const tokenResponse = await fetch("https://api.instagram.com/oauth/access_token", {
        method: "POST",
        body: new URLSearchParams({
          client_id: appId,
          client_secret: appSecret,
          grant_type: "authorization_code",
          redirect_uri: redirectUri,
          code,
        }),
      });
      if (!tokenResponse.ok) {
        console.error("[instagram-callback] token exchange failed:", tokenResponse.status, await tokenResponse.text());
        return redirect("failed");
      }
      const shortBody = await tokenResponse.json();
      const shortToken = Array.isArray(shortBody.data) ? shortBody.data[0] : shortBody;
      if (!shortToken?.access_token) return redirect("failed");
      if (shortToken.permissions) {
        const perms = Array.isArray(shortToken.permissions)
          ? shortToken.permissions.map(String)
          : String(shortToken.permissions).split(",").map((s: string) => s.trim());
        if (!perms.includes("instagram_business_basic")) {
          return redirect("failed");
        }
      }

      const exchangeUrl = new URL("https://graph.instagram.com/access_token");
      exchangeUrl.searchParams.set("grant_type", "ig_exchange_token");
      exchangeUrl.searchParams.set("client_secret", appSecret);
      exchangeUrl.searchParams.set("access_token", shortToken.access_token);
      const exchangeResponse = await fetch(exchangeUrl);
      if (!exchangeResponse.ok) {
        console.error("[instagram-callback] long-lived exchange failed:", exchangeResponse.status, await exchangeResponse.text());
        return redirect("failed");
      }
      const longToken = await exchangeResponse.json();
      if (!longToken.access_token || !Number.isFinite(Number(longToken.expires_in)) || Number(longToken.expires_in) <= 0) return redirect("failed");

      accessToken = String(longToken.access_token);
      expiresInSeconds = Number(longToken.expires_in);
      account = await instagramProfile(accessToken);
    }

    const { error: saveError } = await admin.rpc("save_instagram_connection", {
      p_brand_id: brand.id,
      p_profile_id: profile.id,
      p_instagram_user_id: account.userId,
      p_username: account.username,
      p_account_type: account.accountType,
      p_profile_picture_url: account.pictureUrl,
      p_access_token: accessToken,
      p_token_expires_at: new Date(Date.now() + expiresInSeconds * 1000).toISOString(),
    });
    if (saveError?.message.includes("instagram_account_conflict") || saveError?.message.includes("instagram_brand_conflict")) return redirect("conflict");
    if (saveError) {
      console.error("[instagram-callback] saveError:", saveError.message);
      return redirect("failed");
    }
    return redirect("connected");
  } catch (err) {
    console.error("[instagram-callback] unexpected error:", err);
    return redirect("failed");
  }
});
