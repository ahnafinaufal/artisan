import { useState } from "react";
import { Button, Card, Chip } from "@heroui/react";
import { AIResponse } from "@/components/ui/ai-response";

/**
 * Organism: AIResponseShowcaseSection
 * Showcase komponen EasyUI AIResponse (@/components/ui/ai-response)
 * dengan streaming markdown, code blocks, citations, dan feedback actions.
 */
export function AIResponseShowcaseSection() {
  const [status, setStatus] = useState<"streaming" | "complete">("complete");

  return (
    <section className="space-y-8">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            AIResponse
          </h2>
          <Chip size="sm" variant="soft" color="accent">
            EasyUI
          </Chip>
        </div>
        <p className="mt-1 text-sm text-muted">
          Komponen respons AI siap streaming dengan markdown, syntax-styled code
          blocks, citations, serta feedback &amp; regenerate actions dari{" "}
          <code>@/components/ui/ai-response</code>.
        </p>
      </div>

      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-foreground">
            Interactive AI Response
          </h3>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={status === "streaming" ? "primary" : "secondary"}
              onPress={() =>
                setStatus((s) => (s === "streaming" ? "complete" : "streaming"))
              }
            >
              {status === "streaming" ? "Set Complete" : "Simulate Streaming"}
            </Button>
          </div>
        </div>

        <AIResponse
          status={status}
          modelName="Claude 3.7 Sonnet"
          content={`Berikut contoh struktur konten **Carousel Instagram** untuk edukasi produk:\n\n1. **Slide 1 (Hook):** Masalah yang paling sering dialami audiens.\n2. **Slide 2–4 (Value):** Penjelasan singkat dengan visual kontras.\n3. **Slide 5 (CTA):** Ajak audiens untuk *Save* atau *Share*.\n\n\`\`\`typescript\nexport const carouselPlan = {\n  slides: 5,\n  cta: "Save & share ke tim kamu!",\n};\n\`\`\``}
          sources={[
            { id: 1, title: "HeroUI Docs", url: "https://heroui.com" },
            { id: 2, title: "EasyUI Components", url: "https://easyui.pro/docs" },
          ]}
          onRegenerate={() => {
            setStatus("streaming");
            window.setTimeout(() => setStatus("complete"), 900);
          }}
        />
      </Card>
    </section>
  );
}
