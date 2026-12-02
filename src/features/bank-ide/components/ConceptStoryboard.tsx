import { useState, type ReactNode } from "react";
import {
  Button,
  ButtonGroup,
  Card,
  Chip,
  Description,
  Dropdown,
  Label,
  Tabs,
} from "@heroui/react";
import {
  Camera,
  ChevronDown,
  Clapperboard,
  Download,
  Edit3,
  FileCode2,
  FileDown,
  Image as ImageIcon,
  Music2,
} from "lucide-react";
import { Timeline } from "../../../components/molecules/Timeline";
import type { ContentIdea } from "../types";
import { buildFrames, getAspect, getBrandStoryboard, type FrameImage, type StoryboardFrame } from "../storyboard";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function StoryboardHeading({
  compact,
  note,
}: {
  compact?: boolean;
  note: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
        <Clapperboard className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-foreground">
          Konsep Visual / Story Board
        </h3>
        <p className="text-[11px] text-muted">
          {compact ? `Template preview · ${note}` : `Acuan visual: ${note}`}
        </p>
      </div>
    </div>
  );
}

function FrameMeta({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
      <span className="text-muted/80">{icon}</span>
      <span className="text-muted">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </span>
  );
}

function FrameThumb({ src, alt }: FrameImage) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-secondary">
      {failed || !src ? (
        <div className="flex h-full w-full items-center justify-center text-muted">
          <ImageIcon className="h-4 w-4" />
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}

export interface ConceptStoryboardProps {
  idea?: Partial<ContentIdea> | null;
  compact?: boolean;
  showScriptVoTabs?: boolean;
  className?: string;
  canEdit?: boolean;
  onEdit?: () => void;
}

function StoryboardTimeline({
  frames,
  mode,
  className = "",
}: {
  frames: StoryboardFrame[];
  mode: "concept" | "vo";
  className?: string;
}) {
  return (
    <div className={className}>
      <Timeline axis="start" size="md" density="compact">
        {frames.map((frame, index) => (
          <Timeline.Item key={frame.id} status={frame.status}>
            <Timeline.Rail>
              <Timeline.Marker>
                <span className="tabular-nums">{index + 1}</span>
              </Timeline.Marker>
              <Timeline.Connector />
            </Timeline.Rail>
            <Timeline.Content>
              <div className="rounded-xl border border-border bg-surface-secondary/40 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip size="sm" variant="soft" color={frame.tone}>
                    {frame.time}
                  </Chip>
                  <span className="text-[11px] font-medium text-muted">
                    {frame.label}
                  </span>
                  <span className="text-[11px] text-muted">
                    {frame.shot}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-3">
                  <FrameThumb src={frame.image.src} alt={frame.image.alt} />

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-sm font-semibold text-foreground">
                      {mode === "vo" ? frame.voTitle : frame.title}
                    </p>
                    <p className="text-xs leading-relaxed text-muted">
                      {mode === "vo" ? frame.voDescription : frame.description}
                    </p>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  <FrameMeta
                    icon={<Camera className="h-3 w-3" />}
                    label="Kamera"
                    value={frame.camera}
                  />
                  <FrameMeta
                    icon={<Music2 className="h-3 w-3" />}
                    label="Audio"
                    value={frame.audio}
                  />
                </div>
              </div>
            </Timeline.Content>
          </Timeline.Item>
        ))}
      </Timeline>
    </div>
  );
}

export function ConceptStoryboard({
  idea,
  compact = false,
  showScriptVoTabs = false,
  className = "",
  canEdit = true,
  onEdit,
}: ConceptStoryboardProps) {
  const storyboard = getBrandStoryboard(idea?.brand);
  const frames = idea?.storyboardFrames?.length
    ? [...idea.storyboardFrames].sort((a, b) => a.position - b.position).map((frame, index): StoryboardFrame => ({
        id: frame.id,
        time: `${frame.startSecond}–${frame.endSecond} dtk`,
        label: frame.label,
        title: frame.title,
        description: frame.visualDescription,
        voTitle: frame.voTitle,
        voDescription: frame.voScript,
        shot: frame.shot,
        camera: frame.camera,
        audio: frame.audio,
        status: index === 0 ? "current" : "default",
        tone: index === 0 ? "accent" : "default",
        image: { src: frame.imageUrl ?? "", alt: frame.imageAlt ?? frame.title },
      }))
    : buildFrames(idea, storyboard.images);
  const duration = idea?.storyboardFrames?.length
    ? Math.max(...idea.storyboardFrames.map((frame) => frame.endSecond))
    : 25;
  const aspect = getAspect(idea?.format);
  const formatLabel = idea?.format ?? "Reels/Short";

  const storyboardName = `storyboard-${(idea?.id ?? "konsep").toLowerCase()}`;
  const [exportOpen, setExportOpen] = useState(false);

  const exportMarkdown = () => {
    const lines = [
      `# Konsep Visual / Storyboard — ${idea?.title ?? "Storyboard"}`,
      "",
      `**Brand:** ${idea?.brand ?? "-"} · **Format:** ${formatLabel} · ${frames.length} frame · ${duration} detik · ${aspect}`,
      "",
      ...frames.flatMap((frame, index) => [
        `## Frame ${index + 1} · ${frame.time} · ${frame.label}`,
        "",
        `**Konsep:** ${frame.title}`,
        "",
        frame.description,
        "",
        `**VO:** ${frame.voTitle}`,
        "",
        frame.voDescription,
        "",
        `**Shot:** ${frame.shot} · **Kamera:** ${frame.camera} · **Audio:** ${frame.audio}`,
        "",
      ]),
    ];
    downloadBlob(
      new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" }),
      `${storyboardName}.md`,
    );
  };

  const exportPdf = () => {
    const frameSections = frames
      .map(
        (frame, index) => `
          <section class="frame">
            <p class="frame-caption">Frame ${index + 1} · ${escapeHtml(frame.time)} · ${escapeHtml(frame.label)}</p>
            <h2>${escapeHtml(frame.title)}</h2>
            <p>${escapeHtml(frame.description)}</p>
            <h2>${escapeHtml(frame.voTitle)}</h2>
            <p>${escapeHtml(frame.voDescription)}</p>
            <p class="note">Shot: ${escapeHtml(frame.shot)} · Kamera: ${escapeHtml(frame.camera)} · Audio: ${escapeHtml(frame.audio)}</p>
          </section>`,
      )
      .join("");

    const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(idea?.title ?? "Storyboard")}</title>
<style>
  @page { margin: 20mm; }
  body { margin: 0; color: #18181b; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
  h1 { margin: 0 0 4px; font-size: 20px; }
  h2 { margin: 0 0 4px; font-size: 13px; }
  p { margin: 0 0 6px; font-size: 12px; line-height: 1.6; }
  .meta { margin: 0 0 18px; color: #71717a; font-size: 11px; }
  .frame { padding: 10px 0; }
  .frame + .frame { margin-top: 6px; }
  .frame-caption { margin: 0 0 6px; color: #71717a; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; }
  .note { color: #52525b; font-size: 11px; }
</style>
</head>
<body>
  <h1>${escapeHtml(idea?.title ?? "Konsep Visual / Storyboard")}</h1>
  <p class="meta">${escapeHtml(idea?.brand ?? "-")} · ${escapeHtml(formatLabel)} · ${frames.length} frame · ${duration} detik · ${escapeHtml(aspect)}</p>
  ${frameSections}
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.cssText =
      "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
    iframe.onload = () => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      window.setTimeout(() => iframe.remove(), 1000);
    };
    document.body.appendChild(iframe);
    iframe.srcdoc = html;
  };

  return (
    <Card className={`overflow-hidden p-0 ${className}`}>
      {showScriptVoTabs ? (
        <Tabs defaultSelectedKey="concept" className="w-full">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-secondary/30 px-5 py-4">
            <StoryboardHeading compact={compact} note={storyboard.note} />
            <div className="flex flex-wrap items-center gap-2">
              <Chip size="sm" variant="soft" color="accent">{formatLabel}</Chip>
              <span className="text-[11px] text-muted">{frames.length} frame · {duration} detik · {aspect}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
            <Tabs.ListContainer className="w-fit">
              <Tabs.List
                aria-label="Tampilan storyboard"
                className="w-max! min-w-0!"
              >
                <Tabs.Tab id="concept" className="w-auto!">
                  Konsep
                  <Tabs.Indicator />
                </Tabs.Tab>
                <Tabs.Tab id="vo" className="w-auto!">
                  Script VO
                  <Tabs.Indicator />
                </Tabs.Tab>
              </Tabs.List>
            </Tabs.ListContainer>
            <div className="flex flex-wrap items-center gap-2">
              <ButtonGroup>
                <Dropdown isOpen={exportOpen} onOpenChange={setExportOpen}>
                  <Button variant="secondary" size="sm">
                    <Download className="h-4 w-4" />
                    Export
                  </Button>
                  <Dropdown.Popover placement="bottom end" className="min-w-[240px]">
                    <Dropdown.Menu
                      onAction={(key) => {
                        if (key === "pdf") exportPdf();
                        else exportMarkdown();
                      }}
                    >
                      <Dropdown.Item id="md" textValue="Export .md">
                        <div className="flex h-8 items-start justify-center pt-px">
                          <FileCode2 className="size-4 shrink-0 text-muted" />
                        </div>
                        <div className="flex flex-col">
                          <Label>Export .md</Label>
                          <Description>File Markdown, siap diedit ulang</Description>
                        </div>
                      </Dropdown.Item>
                      <Dropdown.Item id="pdf" textValue="Export PDF">
                        <div className="flex h-8 items-start justify-center pt-px">
                          <FileDown className="size-4 shrink-0 text-muted" />
                        </div>
                        <div className="flex flex-col">
                          <Label>Export PDF</Label>
                          <Description>Dokumen siap cetak dan dibagikan</Description>
                        </div>
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown.Popover>
                </Dropdown>
                <Button
                  variant="secondary"
                  size="sm"
                  isIconOnly
                  aria-label="Pilih format export"
                  onPress={() => setExportOpen(true)}
                >
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </ButtonGroup>
              {onEdit ? (
                <Button variant="secondary" size="sm" isDisabled={!canEdit} onPress={onEdit}>
                  <Edit3 className="h-4 w-4" />
                  Edit storyboard
                </Button>
              ) : null}
            </div>
          </div>
          <Tabs.Panel id="concept">
            <StoryboardTimeline
              frames={frames}
              mode="concept"
              className="px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-3"
            />
          </Tabs.Panel>
          <Tabs.Panel id="vo">
            <StoryboardTimeline
              frames={frames}
              mode="vo"
              className="px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-3"
            />
          </Tabs.Panel>
        </Tabs>
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3 bg-surface-secondary/30 px-5 py-4">
            <StoryboardHeading compact={compact} note={storyboard.note} />
            <div className="flex flex-wrap items-center gap-2">
              <Chip size="sm" variant="soft" color="accent">{formatLabel}</Chip>
              <span className="text-[11px] text-muted">{frames.length} frame · {duration} detik · {aspect}</span>
            </div>
          </div>
          <StoryboardTimeline frames={frames} mode="concept" className="p-4 sm:p-5" />
        </>
      )}
    </Card>
  );
}
