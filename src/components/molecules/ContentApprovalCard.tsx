import { useState } from "react";
import { Check, CornerDownLeft, RotateCcw, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ContentApprovalStatus = "pending" | "approved" | "declined";

export interface ContentApprovalMetadataItem {
  label: string;
  value: string;
}

export interface ContentApprovalSummaryRow {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface ContentApprovalData {
  id: string;
  title: string;
  subtitle: string;
  status: ContentApprovalStatus;
  metadata: ContentApprovalMetadataItem[];
  summary: ContentApprovalSummaryRow[];
  badgeText?: string;
  alwaysAllowLabel?: string;
  approveLabel?: string;
  declineLabel?: string;
}

export interface ContentApprovalCardProps {
  data: ContentApprovalData;
  onApprove?: (alwaysAllow: boolean) => void;
  onDecline?: () => void;
  className?: string;
}

/**
 * Molecule: ContentApprovalCard
 * Kartu persetujuan aksi AI (gaya Custom Approval) untuk menyimpan atau menolak
 * draf ide konten ke Bank Ide dengan token tema HeroUI v3.
 */
export function ContentApprovalCard({
  data,
  onApprove,
  onDecline,
  className,
}: ContentApprovalCardProps) {
  const [alwaysAllow, setAlwaysAllow] = useState(false);

  return (
    <div
      className={cn(
        "w-full rounded-2xl border border-border bg-surface p-4 text-foreground shadow-surface",
        className,
      )}
    >
      {/* Header: Thumbnail Icon + Title & Subtitle */}
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-secondary text-accent">
          <Sparkles className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="truncate text-sm font-semibold text-foreground">
            {data.title}
          </h4>
          <p className="truncate text-xs text-muted">{data.subtitle}</p>
        </div>
      </div>

      {/* Metadata 4-column grid */}
      {data.metadata.length > 0 && (
        <div className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-2.5 sm:grid-cols-4">
          {data.metadata.map((item) => (
            <div key={item.label} className="min-w-0">
              <div className="truncate text-[11px] text-muted">{item.label}</div>
              <div className="truncate text-xs font-medium text-foreground">
                {item.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Key-value summary rows */}
      {data.summary.length > 0 && (
        <div className="mt-3.5 space-y-1.5 border-t border-border/60 pt-3 text-xs">
          {data.summary.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-3"
            >
              <span
                className={cn(
                  "truncate",
                  row.highlight
                    ? "font-semibold text-foreground"
                    : "text-muted",
                )}
              >
                {row.label}
              </span>
              <span
                className={cn(
                  "shrink-0 tabular-nums",
                  row.highlight
                    ? "font-semibold text-foreground"
                    : "font-medium text-foreground",
                )}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Soft status / guarantee pill */}
      {data.badgeText && (
        <div className="mt-3">
          <span className="inline-flex items-center rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
            {data.badgeText}
          </span>
        </div>
      )}

      {/* Footer: Always allow checkbox + Decline / Approve actions */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-border/60 pt-3">
        {data.status === "pending" ? (
          <>
            <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] text-muted select-none hover:text-foreground">
              <input
                type="checkbox"
                checked={alwaysAllow}
                onChange={(e) => setAlwaysAllow(e.target.checked)}
                className="size-3.5 rounded border border-border bg-surface-secondary accent-accent"
              />
              <span>
                {data.alwaysAllowLabel || "Selalu izinkan buat ide otomatis"}
              </span>
            </label>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onDecline}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>{data.declineLabel || "Tolak"}</span>
                <RotateCcw className="size-3 text-muted" />
              </button>
              <button
                type="button"
                onClick={() => onApprove?.(alwaysAllow)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>{data.approveLabel || "Simpan Ide"}</span>
                <span className="inline-flex items-center gap-0.5 text-[10px] opacity-80">
                  ⌘<CornerDownLeft className="size-2.5" />
                </span>
              </button>
            </div>
          </>
        ) : data.status === "approved" ? (
          <div className="flex w-full items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <Check className="size-3.5" />
              Disetujui &amp; disimpan ke Bank Ide
            </span>
          </div>
        ) : (
          <div className="flex w-full items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
              <X className="size-3.5 text-danger" />
              Ditolak — ide tidak disimpan
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
