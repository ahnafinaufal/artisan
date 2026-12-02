import { Card, Chip } from "@heroui/react";

import { SchedulePlanner } from "@/components/ui/schedule-planner";

/**
 * Organism: SchedulePlannerShowcaseSection
 * Showcase komponen EasyUI SchedulePlanner (@/components/ui/schedule-planner)
 * untuk kalender tugas interaktif dengan view Day/Week/Month.
 */
export function SchedulePlannerShowcaseSection() {
  return (
    <section className="space-y-8">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            SchedulePlanner
          </h2>
          <Chip size="sm" variant="soft" color="accent">
            EasyUI
          </Chip>
        </div>
        <p className="mt-1 text-sm text-muted">
          Kalender penjadwal tugas interaktif dengan view Day, Week, dan Month,
          drag-and-drop time block, agenda yang dapat diurutkan, serta ringkasan
          mingguan dari <code>@/components/ui/schedule-planner</code>.
        </p>
      </div>

      <Card className="p-4 sm:p-5">
        <SchedulePlanner initialDate="2026-11-22" initialView="week" />
      </Card>
    </section>
  );
}