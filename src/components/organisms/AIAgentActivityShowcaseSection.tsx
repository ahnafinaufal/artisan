import { useState } from "react";
import { Button, Card, Chip } from "@heroui/react";
import {
  AIAgentActivity,
  type AgentActivityItemData,
} from "@/components/ui/ai-agent-activity";

const SAMPLE_ACTIVITIES: AgentActivityItemData[] = [
  {
    id: "1",
    type: "thinking",
    title: "Analyze content brief & audience",
    description: "Memetakan tujuan campaign dan target audiens Instagram.",
    status: "success",
    duration: "42ms",
    metadata: { model: "claude-3.7-sonnet", tokens: 312 },
  },
  {
    id: "2",
    type: "searching",
    title: "Search top performing hooks",
    description: "Mengambil referensi hook dengan engagement tertinggi.",
    status: "success",
    duration: "94ms",
    details: {
      input: { channel: "instagram", format: "carousel", limit: 5 },
      output: { matched: 5, topTopic: "Design System Workflow" },
    },
  },
  {
    id: "3",
    type: "code_execution",
    title: "Generate carousel slide outline",
    description: "Menyusun struktur 5 slide beserta CTA.",
    status: "running",
    details: {
      codeSnippet: `export const outline = {\n  slides: 5,\n  cta: "Save & share ke tim kamu!",\n};`,
      language: "typescript",
    },
  },
];

/**
 * Organism: AIAgentActivityShowcaseSection
 * Showcase komponen EasyUI AIAgentActivity (@/components/ui/ai-agent-activity)
 * untuk menampilkan timeline reasoning, tool calls, dan status eksekusi AI agent.
 */
export function AIAgentActivityShowcaseSection() {
  const [isRunning, setIsRunning] = useState(true);

  const activities: AgentActivityItemData[] = SAMPLE_ACTIVITIES.map((item) =>
    item.id === "3"
      ? {
          ...item,
          status: isRunning ? "running" : "success",
          duration: isRunning ? undefined : "128ms",
        }
      : item,
  );

  return (
    <section className="space-y-8">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            AIAgentActivity
          </h2>
          <Chip size="sm" variant="soft" color="accent">
            EasyUI
          </Chip>
        </div>
        <p className="mt-1 text-sm text-muted">
          Timeline untuk melacak proses berpikir, tool calls, API queries, dan
          status eksekusi AI agent dengan parameter &amp; hasil yang dapat
          diinspeksi dari <code>@/components/ui/ai-agent-activity</code>.
        </p>
      </div>

      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-foreground">
            Interactive Agent Timeline
          </h3>
          <Button
            size="sm"
            variant={isRunning ? "primary" : "secondary"}
            onPress={() => setIsRunning((prev) => !prev)}
          >
            {isRunning ? "Mark Complete" : "Simulate Running"}
          </Button>
        </div>

        <AIAgentActivity
          activities={activities}
          isRunning={isRunning}
          title="Exploring content & hooks"
          thoughtDuration="2s"
          thoughtSummary="The user wants an Instagram carousel idea. Checking top performing hooks and structuring the 5-slide outline first."
          defaultExpandedIds={["2"]}
        />
      </Card>
    </section>
  );
}
