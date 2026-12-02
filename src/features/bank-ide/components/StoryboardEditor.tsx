import { useState } from "react";
import { Button, Card, Description, Input, Label, TextArea, TextField } from "@heroui/react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { ContentIdea, IdeaStoryboardFrame } from "../types";
import { getInitialStoryboardFrames } from "../storyboard";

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
    <Card className="space-y-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">Edit storyboard</h3>
          <p className="mt-1 text-sm text-muted">Atur urutan, durasi, visual, dan naskah tiap adegan.</p>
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
        <section key={frame.id} className="space-y-5 rounded-2xl border border-border bg-surface-secondary/30 p-4 sm:p-5" aria-label={`Adegan ${index + 1}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h4 className="text-sm font-semibold text-foreground">Adegan {index + 1}</h4>
              <p className="mt-0.5 text-xs text-muted">{frame.startSecond}–{frame.endSecond} detik</p>
            </div>
            <div className="flex items-center gap-1">
              <Button isIconOnly size="sm" variant="ghost" aria-label={`Pindah adegan ${index + 1} ke atas`} isDisabled={index === 0} onPress={() => move(index, -1)}><ArrowUp className="h-4 w-4" /></Button>
              <Button isIconOnly size="sm" variant="ghost" aria-label={`Pindah adegan ${index + 1} ke bawah`} isDisabled={index === frames.length - 1} onPress={() => move(index, 1)}><ArrowDown className="h-4 w-4" /></Button>
              <Button isIconOnly size="sm" variant="danger-soft" aria-label={`Hapus adegan ${index + 1}`} onPress={() => setFrames((prev) => prev.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>

          <div className="space-y-4">
            <h5 className="text-xs font-semibold uppercase tracking-wide text-muted">Alur adegan</h5>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField className="flex flex-col gap-1.5">
                <Label>Label adegan</Label>
                <Input variant="secondary" fullWidth placeholder="Contoh: Hook" value={frame.label} onChange={(e) => update(index, { label: e.target.value })} />
              </TextField>
              <TextField isRequired className="flex flex-col gap-1.5">
                <Label>Judul adegan</Label>
                <Input variant="secondary" fullWidth placeholder="Judul singkat adegan" value={frame.title} onChange={(e) => update(index, { title: e.target.value })} />
              </TextField>
              <TextField className="flex flex-col gap-1.5">
                <Label>Mulai (detik)</Label>
                <Input variant="secondary" fullWidth type="number" min={0} value={String(frame.startSecond)} onChange={(e) => update(index, { startSecond: Number(e.target.value) })} />
              </TextField>
              <TextField className="flex flex-col gap-1.5">
                <Label>Selesai (detik)</Label>
                <Input variant="secondary" fullWidth type="number" min={0} value={String(frame.endSecond)} onChange={(e) => update(index, { endSecond: Number(e.target.value) })} />
              </TextField>
            </div>
          </div>

          <div className="space-y-4 border-t border-border pt-4">
            <h5 className="text-xs font-semibold uppercase tracking-wide text-muted">Visual</h5>
            <TextField className="flex flex-col gap-1.5">
              <Label>Deskripsi visual</Label>
              <TextArea variant="secondary" fullWidth rows={3} placeholder="Apa yang terlihat di layar?" value={frame.visualDescription} onChange={(e) => update(index, { visualDescription: e.target.value })} />
            </TextField>
            <TextField className="flex flex-col gap-1.5">
              <Label>Gambar referensi (URL)</Label>
              <Input variant="secondary" fullWidth placeholder="https://…" value={frame.imageUrl ?? ""} onChange={(e) => update(index, { imageUrl: e.target.value })} />
              <Description>Opsional. Gunakan tautan langsung ke gambar adegan.</Description>
            </TextField>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField className="flex flex-col gap-1.5">
                <Label>Jenis shot</Label>
                <Input variant="secondary" fullWidth placeholder="Contoh: close-up" value={frame.shot} onChange={(e) => update(index, { shot: e.target.value })} />
              </TextField>
              <TextField className="flex flex-col gap-1.5">
                <Label>Gerakan kamera</Label>
                <Input variant="secondary" fullWidth placeholder="Contoh: handheld" value={frame.camera} onChange={(e) => update(index, { camera: e.target.value })} />
              </TextField>
            </div>
          </div>

          <div className="space-y-4 border-t border-border pt-4">
            <h5 className="text-xs font-semibold uppercase tracking-wide text-muted">Voice over &amp; audio</h5>
            <TextField className="flex flex-col gap-1.5">
              <Label>Judul VO</Label>
              <Input variant="secondary" fullWidth placeholder="Kalimat pembuka VO" value={frame.voTitle} onChange={(e) => update(index, { voTitle: e.target.value })} />
            </TextField>
            <TextField className="flex flex-col gap-1.5">
              <Label>Naskah VO</Label>
              <TextArea variant="secondary" fullWidth rows={3} placeholder="Tulis naskah voice over" value={frame.voScript} onChange={(e) => update(index, { voScript: e.target.value })} />
            </TextField>
            <TextField className="flex flex-col gap-1.5">
              <Label>Audio / SFX</Label>
              <Input variant="secondary" fullWidth placeholder="Musik, efek suara, atau suasana" value={frame.audio} onChange={(e) => update(index, { audio: e.target.value })} />
            </TextField>
          </div>
        </section>
      ))}
      {error ? <p className="text-sm text-danger" role="alert">{error}</p> : null}
      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button variant="secondary" onPress={onCancel}>Batal</Button>
        <Button variant="primary" isDisabled={saving} onPress={save}>{saving ? "Menyimpan…" : "Simpan storyboard"}</Button>
      </div>
    </Card>
  );
}
