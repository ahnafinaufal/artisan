import { useRef, useState } from "react";
import { Card, Chip } from "@heroui/react";
import { Bot, Sparkles, User } from "lucide-react";
import {
  PromptInput,
  type PromptModel,
  type PromptSubmit,
} from "@/components/ui/prompt-input";

const DEMO_MODELS: PromptModel[] = [
  { id: "fast", name: "Fast", description: "Quick answers", badge: "Fast" },
  {
    id: "reasoning",
    name: "Reasoning",
    description: "Thinks longer",
    badge: "Deep",
  },
];

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  text: string;
  model?: string;
  files?: string[];
}

/**
 * Organism: PromptInputShowcaseSection
 * Showcase komponen EasyUI PromptInput (@/components/ui/prompt-input)
 * dengan auto-growing textarea, streaming stop control, attachment chips,
 * model picker, dan prompt history.
 */
export function PromptInputShowcaseSection() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Halo! Coba ketik prompt, lampirkan file (drag & drop / paste), atau pilih model di bawah.",
      model: "Fast",
    },
  ]);
  const [streaming, setStreaming] = useState(false);
  const timerRef = useRef<number | null>(null);

  const handleSend = async ({ text, files, model }: PromptSubmit) => {
    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      files: files.map((f) => f.name),
      model: model?.name,
    };
    setMessages((prev) => [...prev, userMsg]);
    setStreaming(true);

    timerRef.current = window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: `Respons simulasi (${model?.name ?? "Default"}) untuk: "${text}"${
            files.length > 0 ? ` · ${files.length} lampiran diterima` : ""
          }.`,
          model: model?.name,
        },
      ]);
      setStreaming(false);
    }, 900);
  };

  const handleStop = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setStreaming(false);
  };

  return (
    <section className="space-y-8">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            PromptInput
          </h2>
          <Chip size="sm" variant="soft" color="accent">
            EasyUI
          </Chip>
        </div>
        <p className="mt-1 text-sm text-muted">
          AI chat composer interaktif dengan auto-growing textarea, streaming
          stop control, attachment chips (drag-and-drop &amp; paste), model
          picker, dan prompt history dari <code>@/components/ui/prompt-input</code>.
        </p>
      </div>

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            <h3 className="text-base font-semibold text-foreground">
              Interactive AI Composer
            </h3>
          </div>
          {streaming ? (
            <Chip size="sm" variant="soft" color="warning">
              Streaming… (tekan Esc atau Stop)
            </Chip>
          ) : null}
        </div>

        <div className="mb-4 max-h-64 space-y-2.5 overflow-y-auto rounded-xl border border-border bg-surface-secondary/40 p-3.5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 text-xs ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" ? (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                  <Bot className="h-3.5 w-3.5" />
                </span>
              ) : null}

              <div
                className={`max-w-[80%] rounded-xl px-3 py-2 ${
                  msg.role === "user"
                    ? "bg-accent text-accent-foreground"
                    : "border border-border bg-surface text-foreground"
                }`}
              >
                <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                {msg.files && msg.files.length > 0 ? (
                  <p className="mt-1 text-[11px] opacity-80">
                    Lampiran: {msg.files.join(", ")}
                  </p>
                ) : null}
              </div>

              {msg.role === "user" ? (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-secondary text-foreground">
                  <User className="h-3.5 w-3.5" />
                </span>
              ) : null}
            </div>
          ))}
        </div>

        <PromptInput
          onSend={handleSend}
          models={DEMO_MODELS}
          streaming={streaming}
          onStop={handleStop}
          placeholder="Message the assistant…"
        />
      </Card>
    </section>
  );
}
