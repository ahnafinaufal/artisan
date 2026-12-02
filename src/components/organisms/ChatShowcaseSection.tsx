import { useState } from "react";
import { Card, Chip } from "@heroui/react";
import {
  Chat,
  type ChatConversationThread,
  type ChatMessageItem,
} from "@/components/ui/chat";

const DEMO_THREADS: ChatConversationThread[] = [
  {
    id: "demo-1",
    title: "Data Table Architecture",
    timestamp: "10:42 AM",
    group: "Today",
  },
  {
    id: "demo-2",
    title: "Framer Motion Spring Tokens",
    timestamp: "Yesterday",
    group: "Yesterday",
  },
  {
    id: "demo-3",
    title: "Accessibility (WCAG) Audit",
    timestamp: "3 days ago",
    group: "Previous",
  },
];

const INITIAL_MESSAGES: ChatMessageItem[] = [
  {
    id: "1",
    role: "user",
    author: "Alex",
    content: "Can you show me how to compose an accessible data table in EasyUI?",
    timestamp: "10:41 AM",
  },
  {
    id: "2",
    role: "assistant",
    author: "EasyAI Assistant",
    content:
      "Certainly! EasyUI provides a fully compound `<DataTable>` component with sorting, searching, selection, and responsive pagination:\n\n```tsx\n<DataTable data={users} columns={columns}>\n  <DataTableToolbar title=\"Team Directory\" />\n  <DataTableFilters />\n  <DataTableContent />\n  <DataTablePagination />\n</DataTable>\n```\n\nIt adheres to strict monochromatic styling and supports full keyboard navigation out of the box.",
    timestamp: "10:42 AM",
  },
];

/**
 * Organism: ChatShowcaseSection
 * Showcase komponen EasyUI Chat (@/components/ui/chat) dengan thread sidebar,
 * rich message rendering, file attachments, dan composer.
 */
export function ChatShowcaseSection() {
  const [messages, setMessages] = useState<ChatMessageItem[]>(INITIAL_MESSAGES);
  const [activeThreadId, setActiveThreadId] = useState("demo-1");

  const handleSendMessage = (text: string) => {
    const nextUser: ChatMessageItem = {
      id: `u-${Date.now()}`,
      role: "user",
      author: "Alex",
      content: text,
      timestamp: "Just now",
    };
    setMessages((prev) => [...prev, nextUser]);
  };

  return (
    <section className="space-y-8">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Chat
          </h2>
          <Chip size="sm" variant="soft" color="accent">
            EasyUI
          </Chip>
        </div>
        <p className="mt-1 text-sm text-muted">
          Komponen percakapan lengkap dengan sidebar riwayat thread, rendering
          markdown &amp; code block, lampiran file, dan composer dari{" "}
          <code>@/components/ui/chat</code>.
        </p>
      </div>

      <Card className="overflow-hidden border border-border p-0">
        <Chat
          messages={messages}
          onSendMessage={handleSendMessage}
          threads={DEMO_THREADS}
          activeThreadId={activeThreadId}
          onSelectThread={setActiveThreadId}
          onNewChat={() => setMessages([])}
          onClearChat={() => setMessages([])}
          className="h-[580px] border-0"
        />
      </Card>
    </section>
  );
}
