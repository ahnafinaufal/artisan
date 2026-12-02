import { createClient } from "npm:@supabase/supabase-js@2";

export function requiredEnv(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Konfigurasi ${name} belum tersedia.`);
  return value;
}

export function adminClient() {
  return createClient(requiredEnv("SUPABASE_URL"), requiredEnv("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function appReturnUrl(result: "connected" | "cancelled" | "failed" | "expired" | "conflict") {
  const url = new URL("/workspace/settings/instagram", requiredEnv("INSTAGRAM_APP_URL"));
  url.searchParams.set("instagram", result);
  return url.toString();
}

export function hashState(state: string) {
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(state)).then((digest) =>
    Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")
  );
}

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function instagramProfile(accessToken: string) {
  const url = new URL("https://graph.instagram.com/me");
  url.searchParams.set("fields", "user_id,username,account_type,profile_picture_url");
  url.searchParams.set("access_token", accessToken);
  const response = await fetch(url);
  if (!response.ok) throw new Error("Instagram menolak permintaan profil.");
  const body = await response.json();
  const profile = Array.isArray(body.data) ? body.data[0] : body;
  const userId = profile?.user_id ?? profile?.id;
  if (!userId || !profile?.username) throw new Error("Identitas akun Instagram tidak lengkap.");
  return {
    userId: String(userId),
    username: String(profile.username),
    accountType: profile.account_type ? String(profile.account_type) : null,
    pictureUrl: profile.profile_picture_url ? String(profile.profile_picture_url) : null,
  };
}
