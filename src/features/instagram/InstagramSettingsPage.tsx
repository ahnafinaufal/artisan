import { useEffect, useState, type ReactNode } from "react";
import { AlertDialog, Button, Card, Chip, Label, ListBox, Modal, Select } from "@heroui/react";
import { ArrowUpRight, Plus, RefreshCw, Settings, ShieldCheck, Unplug } from "lucide-react";
import type { AppProfile } from "../auth/types";
import { supabase } from "../../lib/supabase";

interface Brand {
  id: string;
  name: string;
}

interface InstagramAccount {
  id: string;
  brand_id: string;
  instagram_user_id: string;
  username: string;
  account_type: string | null;
  profile_picture_url: string | null;
  connected_at: string;
  checked_at: string | null;
  token_expires_at: string;
  status: "connected" | "needs_reconnect";
}

const canManage = (profile: AppProfile) => profile.role === "Planner" || profile.role === "Approver";

async function invokeInstagram(body: Record<string, string>) {
  const { data, error } = await supabase.functions.invoke("instagram-connect", { body });
  if (error) {
    const detail = error.context instanceof Response
      ? await error.context.clone().json().catch(() => null)
      : null;
    throw new Error(detail?.error ?? error.message);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

function dateLabel(value: string | null) {
  return value
    ? new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(value))
    : "Belum pernah";
}

function needsReconnect(account: InstagramAccount) {
  return account.status === "needs_reconnect" || new Date(account.token_expires_at).getTime() <= Date.now();
}

function ChannelLogo({ logo }: { logo: string }) {
  let mark: ReactNode;
  if (logo === "instagram") {
    mark = (
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)]">
        <img src="/social/instagram.svg" alt="" className="h-5 w-5 brightness-0 invert" />
      </span>
    );
  } else if (logo === "facebook") {
    mark = <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0866FF]"><img src="/social/facebook.svg" alt="" className="h-5 w-5 brightness-0 invert" /></span>;
  } else if (logo === "tiktok" || logo === "threads") {
    mark = <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black"><img src={`/social/${logo}.svg`} alt="" className="h-5 w-5 invert" /></span>;
  } else {
    mark = (
      <svg aria-hidden="true" viewBox="0 0 28 20" className="h-5 w-7">
        <rect x="0" y="0" width="28" height="20" rx="6" fill="#FF0033" />
        <path d="M11 5.5v9l7-4.5z" fill="white" />
      </svg>
    );
  }
  return <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-secondary">{mark}</span>;
}

function ChannelRow({ name, description, logo, action, children }: {
  name: string;
  description: string;
  logo: string;
  action: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="py-5">
      <div className="flex flex-wrap items-center gap-3">
        <ChannelLogo logo={logo} />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-foreground">{name}</h2>
          <p className="mt-0.5 text-sm text-muted">{description}</p>
        </div>
        <div className="shrink-0">{action}</div>
      </div>
      {children}
    </div>
  );
}

export function InstagramSettingsPage({ profile }: { profile: AppProfile }) {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [accounts, setAccounts] = useState<InstagramAccount[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [disconnectTarget, setDisconnectTarget] = useState<InstagramAccount | null>(null);
  const [connectDialogOpen, setConnectDialogOpen] = useState(false);
  const manage = canManage(profile);

  const load = async () => {
    const [brandResult, accountResult] = await Promise.all([
      supabase.from("brands").select("id,name").eq("is_active", true).order("name"),
      supabase.from("instagram_accounts").select("id,brand_id,instagram_user_id,username,account_type,profile_picture_url,connected_at,checked_at,token_expires_at,status").order("username"),
    ]);
    if (brandResult.error) throw brandResult.error;
    if (accountResult.error) throw accountResult.error;
    const nextBrands = brandResult.data as Brand[];
    const nextAccounts = accountResult.data as InstagramAccount[];
    setBrands(nextBrands);
    setAccounts(nextAccounts);
    setSelectedBrand((current) => {
      const available = nextBrands.filter((brand) => !nextAccounts.some((account) => account.brand_id === brand.id));
      return available.some((brand) => brand.id === current) ? current : (available[0]?.id ?? null);
    });
  };

  useEffect(() => {
    const result = new URLSearchParams(window.location.search).get("instagram");
    if (result) {
      const messages: Record<string, string> = {
        connected: "Akun Instagram berhasil dihubungkan.",
        cancelled: "Koneksi Instagram dibatalkan.",
        failed: "Koneksi Instagram gagal. Silakan coba lagi.",
        expired: "Sesi koneksi kedaluwarsa. Silakan mulai lagi.",
        conflict: "Akun Instagram tersebut sudah terhubung ke brand lain.",
      };
      setNotice(messages[result] ?? "Proses koneksi Instagram selesai.");
      window.history.replaceState(null, "", window.location.pathname);
    }
    void load().catch((cause: unknown) => {
      const dbError = cause as { code?: string; message?: string };
      setError(dbError.code === "PGRST205" || dbError.code === "42P01"
        ? "Integrasi Instagram belum aktif di database. Terapkan migrasi Supabase terlebih dahulu."
        : cause instanceof Error ? cause.message : "Data koneksi gagal dimuat.");
    }).finally(() => setLoading(false));
  }, []);

  const startConnection = async (brandId: string) => {
    setError("");
    setNotice("");
    setBusy(`connect:${brandId}`);
    try {
      const data = await invokeInstagram({ action: "start", brandId });
      if (!data?.authorizationUrl) throw new Error(data?.error ?? "Tautan otorisasi tidak tersedia.");
      window.location.assign(data.authorizationUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Koneksi gagal dimulai.");
      setConnectDialogOpen(false);
      setBusy(null);
    }
  };

  const checkConnection = async (accountId: string) => {
    setError("");
    setNotice("");
    setBusy(`check:${accountId}`);
    try {
      const data = await invokeInstagram({ action: "check", accountId });
      await load();
      setNotice(data?.status === "needs_reconnect" ? "Koneksi perlu disambungkan ulang." : "Koneksi Instagram masih aktif.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Koneksi gagal diperiksa.");
    } finally {
      setBusy(null);
    }
  };

  const disconnect = async () => {
    if (!disconnectTarget) return;
    setError("");
    setBusy(`disconnect:${disconnectTarget.id}`);
    try {
      await invokeInstagram({ action: "disconnect", accountId: disconnectTarget.id });
      setDisconnectTarget(null);
      await load();
      setNotice("Koneksi di Artisan telah diputus.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Koneksi gagal diputus.");
    } finally {
      setBusy(null);
    }
  };

  const availableBrands = brands.filter((brand) => !accounts.some((account) => account.brand_id === brand.id));

  return (
    <section className="mx-auto w-full max-w-[1100px]">
      <Card className="overflow-hidden border border-border p-0">
        <Card.Content className="p-0">
          <header className="flex items-start justify-between gap-4 px-5 py-6 sm:px-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Akun Sosial</h1>
              <p className="mt-2 text-sm text-muted">Kelola channel sosial yang terhubung ke workspace.</p>
            </div>
            <Settings aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-muted" />
          </header>

          {error ? <p role="alert" className="mx-5 mb-4 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger sm:mx-6">{error}</p> : null}
          {notice ? <p role="status" className="mx-5 mb-4 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-foreground sm:mx-6">{notice}</p> : null}

          <div className="mx-5 divide-y divide-border border-t border-border sm:mx-6">
            <ChannelRow
              name="Instagram"
              description="Feed, Reels & Stories"
              logo="instagram"
              action={manage ? (
                <Button
                  variant="outline"
                  size="sm"
                  isDisabled={loading || availableBrands.length === 0 || Boolean(busy)}
                  onPress={() => setConnectDialogOpen(true)}
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  Hubungkan
                </Button>
              ) : <Chip size="sm" variant="soft" color="default">Akses lihat</Chip>}
            >
              {loading ? (
                <p role="status" className="mt-4 text-sm text-muted sm:pl-14">Memuat akun Instagram…</p>
              ) : !error && accounts.length > 0 ? (
                <div className="mt-4 space-y-3 sm:pl-14">
                  {accounts.map((account) => {
                    const reconnect = needsReconnect(account);
                    const brand = brands.find((item) => item.id === account.brand_id);
                    return (
                      <div key={account.id} className="flex flex-col gap-3 rounded-xl border border-border bg-surface-secondary/40 p-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface">
                            {account.profile_picture_url
                              ? <img src={account.profile_picture_url} alt="" className="h-full w-full object-cover" />
                              : <img src="/social/instagram.svg" alt="" className="h-5 w-5" />}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-sm font-semibold text-foreground">@{account.username}</p>
                              <Chip size="sm" variant="soft" color={reconnect ? "warning" : "success"}>
                                {reconnect ? "Sambung ulang" : "Terhubung"}
                              </Chip>
                            </div>
                            <p className="mt-1 text-xs text-muted">{brand?.name ?? "Brand tidak ditemukan"} · Diperiksa {dateLabel(account.checked_at)}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {manage ? (
                            <>
                              <Button variant="ghost" size="sm" isDisabled={Boolean(busy)} onPress={() => void checkConnection(account.id)}>
                                <RefreshCw aria-hidden="true" className="h-4 w-4" />
                                {busy === "check:" + account.id ? "Memeriksa…" : "Periksa"}
                              </Button>
                              {reconnect ? (
                                <Button variant="secondary" size="sm" isDisabled={Boolean(busy)} onPress={() => void startConnection(account.brand_id)}>
                                  Sambung ulang
                                </Button>
                              ) : null}
                              <Button variant="danger-soft" size="sm" isDisabled={Boolean(busy)} onPress={() => setDisconnectTarget(account)}>
                                <Unplug aria-hidden="true" className="h-4 w-4" /> Putuskan
                              </Button>
                            </>
                          ) : null}
                          <Button variant="ghost" size="sm" onPress={() => window.open("https://www.instagram.com/" + encodeURIComponent(account.username) + "/", "_blank", "noopener,noreferrer")}>
                            Lihat profil <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : !error ? (
                <p className="mt-4 text-sm text-muted sm:pl-14">
                  {manage ? "Belum ada akun Instagram terhubung. Pilih Hubungkan untuk memulai." : "Belum ada akun Instagram terhubung."}
                </p>
              ) : null}
            </ChannelRow>

            {([
              ["Facebook", "Facebook Pages", "facebook"],
              ["TikTok", "Video pendek", "tiktok"],
              ["YouTube", "Video & Shorts", "youtube"],
              ["Threads", "Teks & media", "threads"],
            ] as const).map(([name, description, logo]) => (
              <ChannelRow
                key={name}
                name={name}
                description={description}
                logo={logo}
                action={<span className="inline-flex min-h-9 items-center rounded-xl border border-border px-3 text-sm text-muted">Segera hadir</span>}
              />
            ))}
          </div>

          <div className="flex gap-3 border-t border-border bg-surface-secondary/30 px-5 py-4 sm:px-6">
            <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <p className="text-xs leading-relaxed text-muted">
              Koneksi Instagram hanya meminta akses dasar. Kata sandi tidak dimasukkan di Artisan; token disimpan di sisi server.
            </p>
          </div>
        </Card.Content>
      </Card>

      <Modal isOpen={connectDialogOpen} onOpenChange={setConnectDialogOpen}>
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className="sm:max-w-[420px]">
              <Modal.CloseTrigger />
              <Modal.Header className="gap-1">
                <Modal.Icon className="bg-accent/10 text-accent">
                  <img src="/social/instagram.svg" alt="" className="h-5 w-5" />
                </Modal.Icon>
                <Modal.Heading>Hubungkan Instagram</Modal.Heading>
                <p className="text-sm text-muted">Pilih brand yang akan memakai akun Instagram ini.</p>
              </Modal.Header>
              <Modal.Body className="space-y-3">
                <Select
                  variant="secondary"
                  aria-label="Brand untuk akun Instagram"
                  placeholder="Pilih brand"
                  selectedKey={selectedBrand}
                  onSelectionChange={(key) => setSelectedBrand(key ? String(key) : null)}
                >
                  <Label>Brand</Label>
                  <Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {availableBrands.map((brand) => (
                        <ListBox.Item key={brand.id} id={brand.id} textValue={brand.name}>
                          {brand.name}<ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                </Select>
                <p className="text-xs leading-relaxed text-muted">Setelah melanjutkan, Anda akan diarahkan ke halaman resmi Instagram untuk memberi izin.</p>
              </Modal.Body>
              <Modal.Footer>
                <Button slot="close" variant="tertiary">Batal</Button>
                <Button variant="primary" isDisabled={!selectedBrand || Boolean(busy)} onPress={() => { if (selectedBrand) void startConnection(selectedBrand); }}>
                  {busy?.startsWith("connect:") ? "Membuka Instagram…" : "Lanjutkan"}
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      <AlertDialog isOpen={Boolean(disconnectTarget)} onOpenChange={(open) => { if (!open) setDisconnectTarget(null); }}>
        <AlertDialog.Backdrop>
          <AlertDialog.Container>
            <AlertDialog.Dialog className="sm:max-w-[420px]">
              <AlertDialog.CloseTrigger />
              <AlertDialog.Header><AlertDialog.Icon status="danger" /><AlertDialog.Heading>Putuskan koneksi Instagram?</AlertDialog.Heading></AlertDialog.Header>
              <AlertDialog.Body><p className="text-sm text-muted">Akun @{disconnectTarget?.username} akan dihapus dari Artisan. Anda dapat menghubungkannya kembali kapan saja.</p></AlertDialog.Body>
              <AlertDialog.Footer>
                <Button slot="close" variant="tertiary">Batal</Button>
                <Button variant="danger" isDisabled={Boolean(busy)} onPress={() => void disconnect()}>{busy?.startsWith("disconnect:") ? "Memutus…" : "Putuskan koneksi"}</Button>
              </AlertDialog.Footer>
            </AlertDialog.Dialog>
          </AlertDialog.Container>
        </AlertDialog.Backdrop>
      </AlertDialog>
    </section>
  );
}
