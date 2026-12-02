import { NotFound } from "@/components/ui/not-found";

export function NotFoundShowcaseSection() {
  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Not Found</h1>
        <p className="mt-1 text-sm text-muted">Tampilan 404 interaktif dari EasyUI.</p>
      </div>
      <div className="overflow-hidden rounded-3xl bg-surface-secondary">
        <NotFound
          headingLevel={2}
          includeDocumentMetadata={false}
          showBack={false}
          path="/components/not-found"
          onAction={() => window.location.assign("/workspace")}
        />
      </div>
    </section>
  );
}
