import { useState } from "react";
import { Button, toast } from "@heroui/react";
import { Sparkles, X } from "lucide-react";
import {
  Chat,
  type ChatAttachment,
  type ChatConversationThread,
  type ChatMessageItem,
} from "@/components/ui/chat";
import type { AgentActivityItemData } from "@/components/ui/ai-agent-activity";

const INITIAL_THREADS: ChatConversationThread[] = [
  {
    id: "t-1",
    title: "Ide Konten Skincare Reels",
    timestamp: "10:42 AM",
    group: "Today",
  },
  {
    id: "t-2",
    title: "Strategi Harbolnas 12.12",
    timestamp: "Kemarin",
    group: "Yesterday",
  },
  {
    id: "t-3",
    title: "Audit Caption & CTA Instagram",
    timestamp: "3 hari lalu",
    group: "Previous",
  },
];

const INITIAL_MESSAGES_BY_THREAD: Record<string, ChatMessageItem[]> = {
  "t-1": [],
  "t-2": [
    {
      id: "m-201",
      role: "user",
      author: "Naufal",
      content: "Buatkan 3 ide konten promo Harbolnas 12.12 untuk Instagram Carousel.",
      timestamp: "09:15 AM",
    },
    {
      id: "m-202",
      role: "assistant",
      author: "Artisan AI",
      content:
        "Berikut 3 ide **Instagram Carousel** untuk campaign **Harbolnas 12.12**:\n\n1. **Bundle Comparison:** Bandingkan harga normal vs harga paket 12.12.\n2. **Checklist Restock:** 5 produk yang paling cepat habis saat payday.\n3. **Countdown Last Call:** Reminder 24 jam terakhir dengan CTA *Save & Checkout*.",
      timestamp: "09:16 AM",
    },
  ],
  "t-3": [
    {
      id: "m-301",
      role: "user",
      author: "Naufal",
      content: "Bagaimana struktur hook yang efektif untuk 3 detik pertama Reels?",
      timestamp: "02:10 PM",
    },
    {
      id: "m-302",
      role: "assistant",
      author: "Artisan AI",
      content:
        "Gunakan pola **Problem + Curiosity**:\n\n```text\n[0-1s] Masalah spesifik audiens\n[1-3s] Konsekuensi atau mitos yang sering salah\n[3s+]  Solusi cepat + bukti visual\n```",
      timestamp: "02:11 PM",
    },
  ],
};

/**
 * Floating AI Chat Widget di pojok kanan bawah:
 * Circle icon trigger yang membuka Modal berisi komponen EasyUI Chat.
 */
export function FloatingAiChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [threads, setThreads] =
    useState<ChatConversationThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>("t-1");
  const [messagesByThread, setMessagesByThread] = useState<
    Record<string, ChatMessageItem[]>
  >(INITIAL_MESSAGES_BY_THREAD);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeActivities, setActiveActivities] = useState<
    AgentActivityItemData[]
  >([]);

  const activeMessages = messagesByThread[activeThreadId] ?? [];

  const handleSendMessage = (
    content: string,
    attachments?: ChatAttachment[],
  ) => {
    const now = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    const userMsg: ChatMessageItem = {
      id: `u-${Date.now()}`,
      role: "user",
      author: "Naufal",
      content,
      timestamp: now,
      attachments,
    };

    const targetThreadId = activeThreadId;
    setMessagesByThread((prev) => ({
      ...prev,
      [targetThreadId]: [...(prev[targetThreadId] ?? []), userMsg],
    }));

      const thoughtSummary = `Memahami kebutuhan "${content}", mencari angle hook yang paling relevan, lalu menyusun draf ide konten siap simpan ke Bank Ide.`;

      setIsGenerating(true);
      setActiveActivities([
        {
          id: "act-1",
          type: "reading",
          title: "Menganalisis brief & konteks audiens",
          status: "running",
        },
      ]);

      window.setTimeout(() => {
        setActiveActivities([
          {
            id: "act-1",
            type: "reading",
            title: "Menganalisis brief & konteks audiens",
            status: "success",
          },
          {
            id: "act-2",
            type: "searching",
            title: "Mencari referensi hook & format Instagram",
            status: "running",
          },
        ]);
      }, 380);

      window.setTimeout(() => {
        setActiveActivities([
          {
            id: "act-1",
            type: "reading",
            title: "Menganalisis brief & konteks audiens",
            status: "success",
          },
          {
            id: "act-2",
            type: "searching",
            title: "Mencari referensi hook & format Instagram",
            status: "success",
          },
          {
            id: "act-3",
            type: "tool_execution",
            title: "Menyusun draf ide & struktur CTA",
            status: "running",
          },
        ]);
      }, 760);

      window.setTimeout(() => {
        const completedActivities: AgentActivityItemData[] = [
          {
            id: "act-1",
            type: "reading",
            title: "Menganalisis brief & konteks audiens",
            status: "success",
          },
          {
            id: "act-2",
            type: "searching",
            title: "Mencari referensi hook & format Instagram",
            status: "success",
          },
          {
            id: "act-3",
            type: "tool_execution",
            title: "Menyusun draf ide & struktur CTA",
            status: "success",
          },
        ];

        const cleanTitle =
          content.length > 42 ? `${content.slice(0, 42).trim()}...` : content;

        const reply: ChatMessageItem = {
          id: `a-${Date.now()}`,
          role: "assistant",
          author: "Artisan AI",
          content: `Berikut draf ide untuk **${content}**:\n\n- **Hook:** Tarik perhatian audiens dalam 3 detik pertama.\n- **Angle:** Fokus pada masalah nyata dan solusi praktis.\n- **CTA:** Ajak audiens *Save* atau *Share* postingan ini.${
            attachments && attachments.length > 0
              ? `\n\nLampiran diterima: ${attachments.map((a) => a.name).join(", ")}`
              : ""
          }`,
          timestamp: new Date().toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          }),
          thoughtSummary,
          thoughtDuration: "1s",
          activities: completedActivities,
        approval: {
          id: `apr-${Date.now()}`,
          title: `Simpan Ide: ${cleanTitle}`,
          subtitle: "Bank Ide Konten · @artisan.studio · ★ 4.9",
          status: "pending",
          metadata: [
            { label: "Platform", value: "Instagram" },
            { label: "Format", value: "Reels / Carousel" },
            { label: "Target Tayang", value: "Jum, 20 Des" },
            { label: "PIC", value: "Naufal" },
          ],
          summary: [
            { label: "Pillar Konten", value: "Edukasi & Tips" },
            { label: "Estimasi Durasi", value: "30–45 detik" },
            { label: "Status Awal", value: "Draft · Siap Review", highlight: true },
          ],
          badgeText: "Dapat diedit kapan saja di Bank Ide",
          alwaysAllowLabel: "Selalu izinkan buat ide otomatis",
          declineLabel: "Tolak",
          approveLabel: "Simpan Ide",
        },
      };

      setMessagesByThread((prev) => ({
        ...prev,
        [targetThreadId]: [...(prev[targetThreadId] ?? []), reply],
      }));
      setActiveActivities([]);
      setIsGenerating(false);
    }, 1150);
  };

  const handleNewChat = () => {
    const newId = `t-${Date.now()}`;
    const newThread: ChatConversationThread = {
      id: newId,
      title: `Percakapan Baru ${threads.length + 1}`,
      timestamp: "Baru saja",
      group: "Today",
    };
    setThreads((prev) => [newThread, ...prev]);
    setMessagesByThread((prev) => ({ ...prev, [newId]: [] }));
    setActiveThreadId(newId);
  };

  const handleApprovalAction = (
    messageId: string,
    action: "approve" | "decline",
    alwaysAllow?: boolean,
  ) => {
    setMessagesByThread((prev) => ({
      ...prev,
      [activeThreadId]: (prev[activeThreadId] ?? []).map((msg) =>
        msg.id === messageId && msg.approval
          ? {
              ...msg,
              approval: {
                ...msg.approval,
                status: action === "approve" ? "approved" : "declined",
              },
            }
          : msg,
      ),
    }));

    if (action === "approve") {
      toast.success("Ide konten disimpan ke Bank Ide", {
        description: alwaysAllow
          ? "Preferensi buat ide otomatis diaktifkan."
          : "Kamu dapat mengedit detailnya kapan saja di Bank Ide.",
      });
    } else {
      toast("Draf ide ditolak", {
        description: "Kamu bisa minta AI membuat variasi ide lainnya.",
      });
    }
  };

  return (
    <>
      {/* Circle Trigger Button di kanan bawah */}
      <div className="fixed right-5 bottom-5 z-50">
        <Button
          isIconOnly
          variant="primary"
          aria-label={isOpen ? "Tutup AI Chat" : "Buka AI Chat"}
          onPress={() => setIsOpen((prev) => !prev)}
          className="h-12 w-12 rounded-full shadow-overlay"
        >
          {isOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Sparkles className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* Floating AI Chat panel (non-modal: tidak mengunci scroll/klik di luar) */}
      {isOpen && (
        <div className="fixed right-5 bottom-20 z-50 w-[min(440px,calc(100vw-1.5rem))]">
          <div className="relative h-[min(720px,calc(100dvh-7rem))] w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-overlay">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup AI Chat"
              className="absolute right-4 top-4 z-20 rounded-lg bg-transparent p-1 text-muted hover:bg-surface-secondary hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            <Chat
              messages={activeMessages}
              onSendMessage={handleSendMessage}
              isGenerating={isGenerating}
              activeActivities={activeActivities}
              activeThoughtSummary="Memahami kebutuhan konten, mencari referensi hook, dan menyusun draf ide untuk Bank Ide."
              activeThoughtDuration="1s"
              threads={threads}
              activeThreadId={activeThreadId}
              onSelectThread={setActiveThreadId}
              onNewChat={handleNewChat}
              onRenameThread={(id, title) => {
                setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, title } : t)));
              }}
              onDeleteThread={(id) => {
                setThreads((prev) => prev.filter((t) => t.id !== id));
                setMessagesByThread((prev) => {
                  const next = { ...prev };
                  delete next[id];
                  return next;
                });
                if (activeThreadId === id) {
                  const remaining = threads.filter((t) => t.id !== id);
                  setActiveThreadId(remaining[0]?.id ?? "");
                }
              }}
              onApprovalAction={handleApprovalAction}
              defaultSidebarOpen={false}
              sidebarMode="overlay"
              className="h-full w-full rounded-none border-0"
            />
          </div>
        </div>
      )}
    </>
  );
}
