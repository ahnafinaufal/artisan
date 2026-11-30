import { useState } from "react";
import { Button, Card, Input, TextArea } from "@heroui/react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { ContentIdea, IdeaStoryboardFrame } from "../types";
import { getInitialStoryboardFrames } from "./ConceptStoryboard";

interface StoryboardEditorProps {
  idea: ContentIdea;
  onSave: (frames: IdeaStoryboardFrame[]) => Promise<void>;
  onCancel: () => void;
}

export function StoryboardEditor({ idea, onSave, onCancel }: StoryboardEditorProps) {
  const [frames, setFrames] = useState<IdeaStoryboardFrame[]>(() =>
    idea.storyboardFrames?.length ? [...idea.storyboardFrames].sort((a, b) => a.position - b.position) : getInitialStoryboardFrames(idea),
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (index: number, change: Partial<IdeaStoryboardFrame>) =>
    setFrames((prev) => prev.map((frame, i) => i === index ? { ...frame, ...change } : frame));

  const move = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= frames.length) return;
    setFrames((prev) => {
      const next = [...prev];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
  };

  const save = async () => {
    if (frames.some((frame) => !frame.title.trim() || !Number.isInteger(frame.startSecond) || !Number.isInteger(frame.endSecond) || frame.startSecond < 0 || frame.endSecond <= frame.startSecond)) {
      setError("Setiap adegan perlu judul dan rentang detik yang valid.");
      return;
    }
    if (frames.some((frame) => frame.imageUrl && !/^https?:\/\//i.test(frame.imageUrl))) {
      setError("URL gambar harus diawali http:// atau https://.");
      return;
    }
    setSaving(true);
    try {
      await onSave(frames.map((frame, index) => ({ ...frame, position: index + 1 })));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Gagal menyimpan storyboard.");
    } finally { setSaving(false); }
  };

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Edit storyboard</h3>
          <p className="text-xs text-muted">Atur adegan, visual, dan naskah VO untuk ide ini.</p>
        </div>
        <Button variant="secondary" size="sm" onPress={() => {
          const last = frames.at(-1);
          const start = last?.endSecond ?? 0;
          setFrames((prev) => [...prev, {
            id: crypto.randomUUID(), position: prev.length + 1, startSecond: start,
            endSecond: start + 5, label: "Adegan", title: "", visualDescription: "",
            voTitle: "", voScript: "", shot: "", camera: "", audio: "",
          }]);
        }}><Plus className="h-4 w-4" /> Tambah adegan</Button>
      </div>

      {frames.map((frame, index) => (
        <div key={frame.id} className="space-y-3 rounded-xl border border-border bg-surface-secondary/30 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">Adegan {index + 1}</span>
            <div className="flex gap-1">
              <Button isIconOnly size="sm" variant="ghost" aria-label="Pindah ke atas" isDisabled={index === 0} onPress={() => move(index, -1)}><ArrowUp className="h-4 w-4" /></Button>
              <Button isIconOnly size="sm" variant="ghost" aria-label="Pindah ke bawah" isDisabled={index === frames.length - 1} onPress={() => move(index, 1)}><ArrowDown className="h-4 w-4" /></Button>
              <Button isIconOnly size="sm" variant="danger-soft" aria-label="Hapus adegan" onPress={() => setFrames((prev) => prev.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input aria-label="Label adegan" placeholder="Label, mis. Hook" value={frame.label} onChange={(e) => update(index, { label: e.target.value })} />
            <Input aria-label="Judul adegan" placeholder="Judul adegan" value={frame.title} onChange={(e) => update(index, { title: e.target.value })} />
            <Input aria-label="Detik mulai" type="number" min={0} value={String(frame.startSecond)} onChange={(e) => update(index, { startSecond: Number(e.target.value) })} />
            <Input aria-label="Detik selesai" type="number" min={0} value={String(frame.endSecond)} onChange={(e) => update(index, { endSecond: Number(e.target.value) })} />
            <TextArea aria-label="Deskripsi visual" placeholder="Apa yang terlihat di layar" value={frame.visualDescription} onChange={(e) => update(index, { visualDescription: e.target.value })} />
            <TextArea aria-label="Naskah VO" placeholder="Naskah voice over" value={frame.voScript} onChange={(e) => update(index, { voScript: e.target.value })} />
            <Input aria-label="Judul VO" placeholder="Judul VO" value={frame.voTitle} onChange={(e) => update(index, { voTitle: e.target.value })} />
            <Input aria-label="URL gambar" placeholder="https://…" value={frame.imageUrl ?? ""} onChange={(e) => update(index, { imageUrl: e.target.value })} />
            <Input aria-label="Shot" placeholder="Shot" value={frame.shot} onChange={(e) => update(index, { shot: e.target.value })} />
            <Input aria-label="Kamera" placeholder="Gerakan kamera" value={frame.camera} onChange={(e) => update(index, { camera: e.target.value })} />
            <Input aria-label="Audio" placeholder="Audio" value={frame.audio} onChange={(e) => update(index, { audio: e.target.value })} />
          </div>
        </div>
      ))}
      {error ? <p className="text-xs text-danger" role="alert">{error}</p> : null}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onPress={onCancel}>Batal</Button>
        <Button variant="primary" isDisabled={saving} onPress={save}>{saving ? "Menyimpan…" : "Simpan storyboard"}</Button>
      </div>
    </Card>
  );
}
