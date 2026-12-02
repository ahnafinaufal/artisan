import { Avatar, Card, Chip, ProgressBar, Separator } from "@heroui/react";
import { CheckCircle2, Circle, Sparkles, Clapperboard } from "lucide-react";
import { USER_AVATAR_IMAGES } from "../../../data/userAvatarImages";
import { PlatformLogo } from "./PlatformLogo";
import type { ContentIdea, Priority } from "../types";
import { formatShortDate } from "../utils";

const PRIORITY_COLOR: Record<Priority, "danger" | "warning" | "default"> = {
  Tinggi: "danger",
  Sedang: "warning",
  Rendah: "default",
};

const hasText = (value?: string) => Boolean(value?.trim());

interface IdeaPreviewProps {
  form: Partial<ContentIdea>;
  requiredDone: number;
  checks: { label: string; done: boolean }[];
  SelectedFormatIcon: typeof Clapperboard | null;
}

export function IdeaPreview({ form, requiredDone, checks, SelectedFormatIcon }: IdeaPreviewProps) {
  return (
          <aside className="lg:col-span-4 lg:sticky lg:top-20">
            <Card className="overflow-hidden border border-border p-0">
              <Card.Content className="space-y-5 p-6">
                {/* Preview Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent/15 text-accent">
                      <Sparkles className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Live Preview
                    </span>
                  </div>
                  <Chip size="sm" variant="soft" color="accent">
                    Draft
                  </Chip>
                </div>

                {/* Title & Campaign Preview Card */}
                <div className="space-y-2.5 rounded-xl border border-border bg-surface-secondary/50 p-4">
                  <h2 className="break-words whitespace-normal text-base font-semibold leading-snug text-foreground">
                    {hasText(form.title)
                      ? form.title
                      : "Judul ide belum diisi"}
                  </h2>
                  <p className="text-xs text-muted">
                    {hasText(form.campaign)
                      ? form.campaign
                      : "Belum ada campaign"}
                  </p>

                  {hasText(form.brand) ? (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <Chip size="sm" variant="soft" color="accent">
                        {form.brand}
                      </Chip>
                    </div>
                  ) : null}
                </div>

                {/* Metadata Grid */}
                <dl className="space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="pt-0.5 text-muted">Platform</dt>
                    <dd className="flex flex-wrap justify-end gap-1">
                      {(form.platforms ?? []).length > 0 ? (
                        (form.platforms ?? []).map((platform) => (
                          <Chip
                            key={platform}
                            size="sm"
                            variant="soft"
                            color="default"
                          >
                            <PlatformLogo
                              platform={platform}
                              className="h-3 w-3 shrink-0"
                            />
                            <Chip.Label>{platform}</Chip.Label>
                          </Chip>
                        ))
                      ) : (
                        <span className="font-medium text-foreground">–</span>
                      )}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted">Format</dt>
                    <dd>
                      {form.format && SelectedFormatIcon ? (
                        <Chip size="sm" variant="soft" color="default">
                          <SelectedFormatIcon className="h-3 w-3" />
                          <Chip.Label>{form.format}</Chip.Label>
                        </Chip>
                      ) : (
                        <span className="font-medium text-foreground">–</span>
                      )}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted">Pillar</dt>
                    <dd className="font-medium text-foreground">
                      {form.pillar ?? "–"}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted">Prioritas</dt>
                    <dd>
                      {form.priority ? (
                        <Chip
                          size="sm"
                          variant="soft"
                          color={PRIORITY_COLOR[form.priority]}
                        >
                          {form.priority}
                        </Chip>
                      ) : (
                        <span className="font-medium text-foreground">–</span>
                      )}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted">PIC</dt>
                    <dd className="flex items-center gap-1.5 font-medium text-foreground">
                      {form.pic ? (
                        <>
                          <Avatar size="sm" className="h-5 w-5">
                            <Avatar.Image
                              alt={form.pic}
                              src={USER_AVATAR_IMAGES[form.pic]}
                            />
                            <Avatar.Fallback>
                              {form.pic.slice(0, 2).toUpperCase()}
                            </Avatar.Fallback>
                          </Avatar>
                          <span>{form.pic}</span>
                        </>
                      ) : (
                        "–"
                      )}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted">Target Tayang</dt>
                    <dd className="font-medium text-foreground">
                      {formatShortDate(form.targetDate)}
                    </dd>
                  </div>
                </dl>

                {/* Info Hook & Deskripsi / Angle (dipindah ke atas Kelengkapan) */}
                <div className="space-y-3 rounded-xl border border-border bg-surface-secondary/50 p-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Hook
                    </p>
                    <p className="mt-1 break-words text-xs leading-relaxed text-foreground">
                      {hasText(form.hook)
                        ? `"${form.hook}"`
                        : "Belum ada hook."}
                    </p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Angle / Deskripsi
                    </p>
                    <p className="mt-1 break-words text-xs leading-relaxed text-muted">
                      {hasText(form.angle)
                        ? form.angle
                        : "Belum ada deskripsi atau sudut pandang konten."}
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Kelengkapan */}
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Kelengkapan
                    </p>
                    <span className="text-xs font-semibold text-foreground">
                      {requiredDone}/10
                    </span>
                  </div>
                  <ProgressBar
                    value={(requiredDone / 10) * 100}
                    color={requiredDone === 10 ? "success" : "accent"}
                    size="sm"
                    aria-label="Kelengkapan field wajib"
                    className="mt-2"
                  >
                    <ProgressBar.Track>
                      <ProgressBar.Fill />
                    </ProgressBar.Track>
                  </ProgressBar>
                  <p className="mt-1.5 text-xs text-muted">
                    10 field wajib untuk pengajuan review.
                  </p>

                  <ul className="mt-3 space-y-2">
                    {checks.map((check) => (
                      <li
                        key={check.label}
                        className="flex items-center gap-2 text-xs"
                      >
                        {check.done ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 shrink-0 text-muted" />
                        )}
                        <span
                          className={
                            check.done ? "text-foreground" : "text-muted"
                          }
                        >
                          {check.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card.Content>
            </Card>
          </aside>
  );
}
