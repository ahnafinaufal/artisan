import { useEffect, useLayoutEffect, useState } from "react";
import { Button, FieldError, Form, Input, Label, Surface, TextField } from "@heroui/react";
import type { Session } from "@supabase/supabase-js";
import { ArrowRight, Clapperboard, LockKeyhole } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { App } from "../../App";
import type { UserRole } from "../bank-ide/types";

export interface AppProfile {
  id: string;
  name: string;
  role: UserRole;
  auth_user_id: string;
}

export function AuthGate() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<AppProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useLayoutEffect(() => {
    if (loading || (session && profile)) return;
    const root = document.documentElement;
    root.classList.add("dark");
    root.setAttribute("data-theme", "dark");
    root.style.colorScheme = "dark";
  }, [loading, session, profile]);

  useEffect(() => {
    let active = true;
    let initialized = false;
    let currentUserId: string | null = null;
    const loadProfile = async (next: Session | null) => {
      if (!active) return;
      const nextUserId = next?.user.id ?? null;
      if (initialized && nextUserId === currentUserId) {
        setSession(next);
        return;
      }
      initialized = true;
      currentUserId = nextUserId;
      setLoading(true);
      setSession(next);
      setProfile(null);
      if (!next) { setLoading(false); return; }
      const { data, error: profileError } = await supabase.from("profiles")
        .select("id,name,role,auth_user_id")
        .eq("auth_user_id", next.user.id).eq("is_active", true).single();
      if (!active) return;
      if (profileError || !data) {
        setError("Akun belum terhubung ke profil aktif. Hubungi administrator.");
        await supabase.auth.signOut();
      } else {
        setProfile(data as AppProfile);
        setError("");
      }
      setLoading(false);
    };
    const { data: listener } = supabase.auth.onAuthStateChange((event, next) => {
      if (event === "TOKEN_REFRESHED") {
        setSession(next);
        return;
      }
      setTimeout(() => { void loadProfile(next); }, 0);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  const signIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const identifier = username.trim().toLowerCase();
    const email = identifier.includes("@") ? identifier : `${identifier}@artisan.test`;
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) setError("Username atau password tidak sesuai.");
    setSubmitting(false);
  };

  if (loading) return (
    <div className="min-h-screen bg-background text-foreground" role="status" aria-label="Memuat aplikasi">
      <span className="sr-only">Memuat aplikasi</span>
      <div className="flex h-16 items-center gap-4 border-b border-border px-6">
        <div className="h-9 w-9 animate-pulse rounded-xl bg-surface-secondary" />
        <div className="h-5 w-28 animate-pulse rounded-lg bg-surface-secondary" />
      </div>
      <div className="flex">
        <div className="hidden min-h-[calc(100vh-4rem)] w-64 border-r border-border p-6 md:block">
          <div className="h-8 w-full animate-pulse rounded-lg bg-surface-secondary" />
          <div className="mt-5 h-8 w-3/4 animate-pulse rounded-lg bg-surface-secondary" />
        </div>
        <div className="w-full space-y-6 p-6 md:p-10">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-surface-secondary" />
          <div className="h-40 w-full animate-pulse rounded-2xl bg-surface" />
        </div>
      </div>
    </div>
  );
  if (session && profile) return <App profile={profile} onSignOut={() => supabase.auth.signOut()} />;

  return (
    <div data-theme="dark" className="dark flex min-h-screen items-center justify-center bg-background px-4 py-8 text-foreground">
      <Surface className="w-full max-w-sm space-y-7 rounded-3xl border border-border bg-surface p-7 shadow-surface sm:p-8">
        <div className="space-y-4 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Clapperboard className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Artisan workspace</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">Masuk ke ruang kerja</h1>
            <p className="mt-1 text-sm text-muted">Kelola ide, campaign, dan proses konten bersama tim.</p>
          </div>
        </div>
        <Form onSubmit={signIn} className="flex flex-col gap-4" aria-label="Masuk ke Artisan">
            <TextField isRequired name="username" type="text" className="space-y-1.5">
              <Label>Username</Label>
              <Input variant="secondary" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="naufal" />
              <FieldError />
            </TextField>
            <TextField isRequired name="password" type="password" className="space-y-1.5">
              <Label>Password</Label>
              <Input variant="secondary" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Masukkan password" />
              <FieldError />
            </TextField>
            {error ? <p className="text-sm text-danger" role="alert">{error}</p> : null}
            <Button type="submit" variant="primary" fullWidth isDisabled={submitting}>
              {submitting ? "Memeriksa akun…" : "Masuk"}<ArrowRight className="h-4 w-4" />
            </Button>
        </Form>
        <p className="flex items-center justify-center gap-2 text-center text-xs text-muted">
          <LockKeyhole className="h-3.5 w-3.5" /> Akses khusus anggota tim
        </p>
      </Surface>
    </div>
  );
}
