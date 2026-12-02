import { useEffect, useMemo, useRef, useState } from "react";
import { AlertDialog, Button, Card, Chip, Input, toast } from "@heroui/react";
import { COLUMNS_CONFIG } from "./mockData";
import { DEFAULT_CATALOG, type IdeaCatalog } from "./catalog";
import type { AppProfile } from "../auth/types";
import { addCatalogOption as createCatalogOption, addComment, addMasterRecord, deleteIdeas, loadBankIdeData, replaceStoryboard, saveIdea, updateIdeas } from "./repository";
import type {
  ColumnKey,
  ContentIdea,
  IdeaFilters,
  IdeaStatus,
  Priority,
  SummaryCardKey,
  UserRole,
} from "./types";
import {
  compareIdeas,
  isNearTargetDate,
  matchesPeriod,
} from "./utils";
import { SummaryCards } from "./components/SummaryCards";
import { IdeaToolbar } from "./components/IdeaToolbar";
import {
  IdeaTable,
  type SortDirection,
} from "./components/IdeaTable";
import { IdeaDetailDrawer } from "./components/IdeaDetailDrawer";
import { CreateIdeaPage } from "./CreateIdeaPage";
import { IdeaDetailPage } from "./IdeaDetailPage";

const DEFAULT_FILTERS: IdeaFilters = {
  search: "",
  brand: "all",
  platform: "all",
  format: "all",
  pillar: "all",
  status: "all",
  priority: "all",
  pic: "all",
  campaign: "all",
  period: "all",
  nearTargetOnly: false,
};

// Tampilkan semua kolom secara default
const DEFAULT_COLUMNS: ColumnKey[] = COLUMNS_CONFIG.map((c) => c.key);

export interface BankIdePageProps {
  profile: AppProfile;
  mode?: "list" | "create" | "edit" | "view";
  onModeChange?: (mode: "list" | "create" | "edit" | "view", id?: string) => void;
}

export function BankIdePage({ profile, mode, onModeChange }: BankIdePageProps) {
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [catalog, setCatalog] = useState<IdeaCatalog>(DEFAULT_CATALOG);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const currentRole: UserRole = profile.role;
  const [view, setView] = useState<"table" | "kanban">("table");
  const [showMasterData, setShowMasterData] = useState(false);
  const [newBrand, setNewBrand] = useState("");
  const [newPic, setNewPic] = useState("");
  const [masterSaving, setMasterSaving] = useState(false);

  const refresh = async () => {
    try {
      const data = await loadBankIdeData();
      setIdeas(data.ideas);
      setCatalog(data.catalog);
      setLoadError("");
      return data.ideas;
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Gagal memuat Bank Ide.");
      throw error;
    } finally { setIsLoading(false); }
  };
  useEffect(() => { void refresh().catch(() => {}); }, []);
  const [filters, setFilters] = useState<IdeaFilters>(DEFAULT_FILTERS);
  const [activeCard, setActiveCard] = useState<SummaryCardKey | null>(null);
  const [visibleColumns, setVisibleColumns] =
    useState<ColumnKey[]>(DEFAULT_COLUMNS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sortField, setSortField] = useState<ColumnKey | null>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(1);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ContentIdea | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [viewingIdea, setViewingIdea] = useState<ContentIdea | null>(null);
  const [editingIdea, setEditingIdea] = useState<ContentIdea | null>(null);
  const addCatalogOption = async (kind: "campaign" | "pillar", name: string, brand: string) => {
    const value = name.trim();
    if (!value) return false;
    if (kind === "campaign") {
      if (catalog.campaigns.some((item) => item.brand === brand && item.name.toLowerCase() === value.toLowerCase())) return false;
    } else {
      if (catalog.pillars.some((item) => item.toLowerCase() === value.toLowerCase())) return false;
    }
    await createCatalogOption(kind, value, brand);
    await refresh();
    return true;
  };
  const detailReturnIdeaRef = useRef<ContentIdea | null>(null);
  const [internalPageMode, setInternalPageMode] = useState<"list" | "create" | "edit" | "view">("list");
  const pageMode = mode ?? internalPageMode;
  useEffect(() => {
    if (mode !== "view" && mode !== "edit") return;
    const match = window.location.pathname.match(/^\/(?:workspace\/)?bank-ide\/(?:view|edit)\/([^/]+)$/);
    if (!match) return;
    const idea = ideas.find((item) => item.id === decodeURIComponent(match[1])) ?? null;
    if (mode === "view") setViewingIdea(idea);
    if (mode === "edit") setEditingIdea(idea);
  }, [mode, ideas]);
  const setPageMode = (nextMode: "list" | "create" | "edit" | "view", id?: string) => {
    setInternalPageMode(nextMode);
    onModeChange?.(nextMode, id);
  };

  // Summary cards follow brand, platform, and period filters, NOT status
  const scopedForSummary = useMemo(() => {
    return ideas.filter((idea) => {
      if (idea.isArchived) return false;
      if (filters.brand !== "all" && idea.brand !== filters.brand) return false;
      if (
        filters.platform !== "all" &&
        !idea.platforms.includes(filters.platform as ContentIdea["platforms"][number])
      ) {
        return false;
      }
      if (!matchesPeriod(idea.createdAt, filters.period)) return false;
      return true;
    });
  }, [ideas, filters.brand, filters.platform, filters.period]);

  const filteredIdeas = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const list = scopedForSummary.filter((idea) => {
      if (q) {
        const hay = [
          idea.id,
          idea.title,
          idea.hook ?? "",
          ...idea.tags,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.format !== "all" && idea.format !== filters.format) return false;
      if (filters.pillar !== "all" && idea.pillar !== filters.pillar) return false;
      if (filters.status !== "all" && idea.status !== filters.status) return false;
      if (filters.priority !== "all" && idea.priority !== filters.priority)
        return false;
      if (filters.pic !== "all" && idea.pic !== filters.pic) return false;
      if (filters.campaign !== "all" && idea.campaign !== filters.campaign)
        return false;
      if (
        filters.nearTargetOnly &&
        !isNearTargetDate(idea.targetDate, idea.status)
      ) {
        return false;
      }
      return true;
    });

    if (!sortField) return list;
    return [...list].sort((a, b) =>
      compareIdeas(a, b, sortField, sortDirection),
    );
  }, [scopedForSummary, filters, sortField, sortDirection]);

  const handleSelectSummaryCard = (key: SummaryCardKey) => {
    if (activeCard === key) {
      setActiveCard(null);
      setFilters((p) => ({ ...p, status: "all", nearTargetOnly: false }));
      return;
    }
    setActiveCard(key);
    setPage(1);
    if (key === "total") {
      setFilters((p) => ({ ...p, status: "all", nearTargetOnly: false }));
    } else if (key === "review") {
      setFilters((p) => ({ ...p, status: "Diajukan", nearTargetOnly: false }));
    } else if (key === "ready") {
      setFilters((p) => ({ ...p, status: "Disetujui", nearTargetOnly: false }));
    } else if (key === "converted") {
      setFilters((p) => ({
        ...p,
        status: "Jadi Konten",
        nearTargetOnly: false,
      }));
    } else if (key === "near_target") {
      setFilters((p) => ({ ...p, status: "all", nearTargetOnly: true }));
    }
  };

  const handleSaveDrawer = async (
    draft: Partial<ContentIdea>,
    targetStatus?: IdeaStatus,
    reason?: string,
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const id = await saveIdea({ ...draft, status: targetStatus ?? draft.status ?? editingIdea?.status ?? "Draft", statusReason: reason ?? draft.statusReason }, profile, editingIdea?.id);
      const updated = await refresh();
      setEditingIdea(updated.find((idea) => idea.id === id) ?? null);
      setViewingIdea((current) => current?.id === id ? updated.find((idea) => idea.id === id) ?? null : current);
      toast.success(`Ide ${id} berhasil disimpan`);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : "Gagal menyimpan ide." };
    }
  };

  const handleConvert = async (idea: ContentIdea) => {
    if (idea.status !== "Disetujui" || idea.linkedContentId || currentRole !== "Approver") return;
    try {
      const contentId = `KNT-${Date.now()}`;
      await saveIdea({ ...idea, status: "Jadi Konten", linkedContentId: contentId }, profile, idea.id);
      await refresh();
      toast.success(`Ide ${idea.id} berhasil dikonversi menjadi ${contentId}`);
    } catch (error) { toast.danger(error instanceof Error ? error.message : "Gagal mengonversi ide."); }
  };

  const handleDuplicate = async (idea: ContentIdea) => {
    try {
      const id = await saveIdea({ ...idea, title: `${idea.title} (Salinan)`, status: "Draft", linkedContentId: undefined }, profile);
      if (idea.storyboardFrames?.length) await replaceStoryboard(id, idea.storyboardFrames);
      await refresh();
      toast.success(`Ide diduplikasi menjadi ${id}`);
    } catch (error) { toast.danger(error instanceof Error ? error.message : "Gagal menduplikasi ide."); }
  };

  const handleDelete = async (idea: ContentIdea) => {
    try {
      await deleteIdeas([idea.id]);
      setSelectedIds((prev) => prev.filter((id) => id !== idea.id));
      await refresh();
      if (pageMode === "view" && viewingIdea?.id === idea.id) {
        setViewingIdea(null);
        setPageMode("list");
      }
      toast.success(`Ide ${idea.id} dihapus`);
    } catch (error) { toast.danger(error instanceof Error ? error.message : "Gagal menghapus ide."); }
  };

  const handleBulkDelete = async () => {
    try {
      const count = selectedIds.length;
      await deleteIdeas(selectedIds);
      setSelectedIds([]);
      await refresh();
      toast.success(`${count} ide dihapus`);
    } catch (error) { toast.danger(error instanceof Error ? error.message : "Gagal menghapus ide."); }
  };

  const applyBulkUpdate = async (changes: Partial<Pick<ContentIdea, "status" | "pic" | "priority">>) => {
    try {
      const count = selectedIds.length;
      await updateIdeas(selectedIds, changes);
      setSelectedIds([]);
      await refresh();
      return count;
    } catch (error) {
      toast.danger(error instanceof Error ? error.message : "Gagal memperbarui ide.");
      return 0;
    }
  };

  const handleAddComment = async (ideaId: string, text: string) => {
    try {
      await addComment(ideaId, text, profile);
      await refresh();
    } catch (error) { toast.danger(error instanceof Error ? error.message : "Gagal menambahkan komentar."); }
  };

  const handleAddMaster = async (kind: "brand" | "pic") => {
    const value = (kind === "brand" ? newBrand : newPic).trim();
    if (!value) return;
    const existing = kind === "brand" ? catalog.brands : catalog.pics;
    if (existing.some((item) => item.toLowerCase() === value.toLowerCase())) {
      toast.danger(`${kind === "brand" ? "Brand" : "PIC"} sudah ada.`);
      return;
    }
    setMasterSaving(true);
    try {
      await addMasterRecord(kind, value);
      await refresh();
      if (kind === "brand") setNewBrand(""); else setNewPic("");
      toast.success(`${kind === "brand" ? "Brand" : "PIC"} ditambahkan`);
    } catch (error) { toast.danger(error instanceof Error ? error.message : "Gagal menambahkan pilihan."); }
    finally { setMasterSaving(false); }
  };

  const deleteDialog = (
    <AlertDialog
      isOpen={Boolean(deleteTarget)}
      onOpenChange={(open) => {
        if (!open) setDeleteTarget(null);
      }}
    >
      <AlertDialog.Backdrop>
        <AlertDialog.Container>
          <AlertDialog.Dialog className="sm:max-w-[400px]">
            <AlertDialog.CloseTrigger />
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>Hapus ide ini?</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p className="text-sm text-muted">
                Ide {deleteTarget?.id} akan dihapus permanen dan tidak bisa
                dikembalikan.
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="tertiary" onPress={() => setDeleteTarget(null)}>
                Batal
              </Button>
              <Button
                variant="danger"
                onPress={() => {
                  if (deleteTarget) void handleDelete(deleteTarget);
                  setDeleteTarget(null);
                }}
              >
                Hapus
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );

  if (pageMode === "view") {
    return (
      <>
        <IdeaDetailPage
          idea={viewingIdea}
          onSaveStoryboard={async (ideaId, frames) => {
            await replaceStoryboard(ideaId, frames);
            await refresh();
            toast.success("Storyboard tersimpan");
          }}
          currentRole={currentRole}
          currentUserName={profile.name}
          onBack={() => {
            setViewingIdea(null);
            setPageMode("list");
          }}
          onEdit={(idea) => {
            setViewingIdea(null);
            detailReturnIdeaRef.current = null;
            setEditingIdea(idea);
            setPageMode("edit", idea.id);
          }}
          onConvert={handleConvert}
          onDuplicate={handleDuplicate}
          onDelete={(idea) => setDeleteTarget(idea)}
          onAddComment={handleAddComment}
        />
        {deleteDialog}
      </>
    );
  }

  if (pageMode !== "list") {
    return (
      <CreateIdeaPage
        existingIdeas={ideas}
        catalog={catalog}
        onAddCatalogOption={addCatalogOption}
        currentRole={currentRole}
        initialIdea={editingIdea}
        onBack={() => {
          const returnIdea = detailReturnIdeaRef.current ?? editingIdea;
          detailReturnIdeaRef.current = null;
          setEditingIdea(null);
          if (returnIdea) {
            setViewingIdea(returnIdea);
            setPageMode("view", returnIdea.id);
            return;
          }
          setPageMode("list");
        }}
        onSave={async (draft, targetStatus) => {
          const result = await handleSaveDrawer(draft, targetStatus);
          if (result.ok && editingIdea) {
            detailReturnIdeaRef.current = {
              ...editingIdea,
              ...draft,
              status: targetStatus ?? editingIdea.status,
            };
          }
          if (result.ok) {
            setFilters(DEFAULT_FILTERS);
            setActiveCard(null);
            setSortField("createdAt");
            setSortDirection("desc");
            setPage(1);
          }
          return result;
        }}
      />
    );
  }

  return (
    <section className="space-y-6">
      {loadError ? <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">{loadError} <Button size="sm" variant="ghost" onPress={() => void refresh().catch(() => {})}>Coba lagi</Button></div> : null}
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Bank Ide Konten
            </h1>
            <Chip size="sm" variant="soft" color="accent">
              Artisan
            </Chip>
          </div>
          <p className="mt-1 text-sm text-muted">
            Tangkap, lengkapi, nilai, dan pilih ide konten sebelum masuk tahap produksi.
          </p>
        </div>
        {currentRole !== "Pengusul" ? <Button variant="secondary" size="sm" onPress={() => setShowMasterData((value) => !value)}>
          {showMasterData ? "Tutup pilihan" : "Kelola Brand & PIC"}
        </Button> : null}
      </div>

      {showMasterData && currentRole !== "Pengusul" ? <Card className="grid gap-5 p-5 sm:grid-cols-2">
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-foreground">Brand</h2>
          <p className="text-xs text-muted">Tersedia: {catalog.brands.join(", ") || "belum ada"}</p>
          <div className="flex gap-2"><Input aria-label="Nama brand baru" value={newBrand} onChange={(event) => setNewBrand(event.target.value)} placeholder="Nama brand baru" /><Button variant="primary" size="sm" isDisabled={masterSaving || !newBrand.trim()} onPress={() => void handleAddMaster("brand")}>Tambah</Button></div>
        </div>
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-foreground">PIC</h2>
          <p className="text-xs text-muted">PIC baru dapat ditugaskan ke ide; akun login dibuat terpisah.</p>
          <div className="flex gap-2"><Input aria-label="Nama PIC baru" value={newPic} onChange={(event) => setNewPic(event.target.value)} placeholder="Nama PIC baru" /><Button variant="primary" size="sm" isDisabled={masterSaving || !newPic.trim()} onPress={() => void handleAddMaster("pic")}>Tambah</Button></div>
        </div>
      </Card> : null}

      {/* 6 Summary Cards */}
      <SummaryCards
        scopedIdeas={scopedForSummary}
        activeCard={activeCard}
        onSelectCard={handleSelectSummaryCard}
      />

      {/* Toolbar, Search, Filter & Bulk Actions */}
      <IdeaToolbar
        currentRole={currentRole}
        totalCount={filteredIdeas.length}
        catalog={catalog}
        filters={filters}
        onChangeFilters={(next) => {
          setFilters((p) => ({ ...p, ...next }));
          setPage(1);
        }}
        onResetFilters={() => {
          setFilters(DEFAULT_FILTERS);
          setActiveCard(null);
          setPage(1);
        }}
        visibleColumns={visibleColumns}
        onToggleColumn={(key) => {
          setVisibleColumns((prev) =>
            prev.includes(key)
              ? prev.filter((k) => k !== key)
              : [...prev, key],
          );
        }}
        selectedCount={selectedIds.length}
        onBulkStatus={(status) => { void applyBulkUpdate({ status }).then((count) => { if (count) toast.success(`Status ${count} ide diubah ke ${status}`); }); }}
        onBulkPic={(pic) => { void applyBulkUpdate({ pic }).then((count) => { if (count) toast.success(`PIC ${count} ide diubah ke ${pic}`); }); }}
        onBulkPriority={(priority: Priority) => { void applyBulkUpdate({ priority }).then((count) => { if (count) toast.success(`Prioritas ${count} ide diubah ke ${priority}`); }); }}
        onBulkDelete={() => setBulkDeleteOpen(true)}
        onOpenNewIdea={() => {
          setEditingIdea(null);
          setDrawerOpen(false);
          setPageMode("create");
        }}
        view={view}
        onChangeView={setView}
      />

      {/* Main Table / Kanban */}
      {view === "table" ? (
      <IdeaTable
        currentRole={currentRole}
        currentUserName={profile.name}
        ideas={filteredIdeas}
        isLoading={isLoading}
        visibleColumns={visibleColumns}
        selectedIds={selectedIds}
        onToggleSelect={(id) =>
          setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
          )
        }
        onToggleSelectAll={(pageIds) => {
          const allSelected =
            pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
          if (allSelected) {
            setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
          } else {
            setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
          }
        }}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={(field, direction) => {
          setSortField(field);
          setSortDirection(direction);
          setPage(1);
        }}
        onClearSort={() => {
          setSortField(null);
          setPage(1);
        }}
        page={page}
        pageSize={10}
        onPageChange={setPage}
        onView={(idea) => {
          setViewingIdea(idea);
          setPageMode("view", idea.id);
        }}
        onEdit={(idea) => {
          setEditingIdea(idea);
          setDrawerOpen(false);
          setPageMode("edit", idea.id);
        }}
        onDuplicate={handleDuplicate}
        onConvert={handleConvert}
        onDelete={(idea) => setDeleteTarget(idea)}
      />
      ) : (
        <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border bg-surface text-sm text-muted">
          Tampilan Kanban (segera hadir)
        </div>
      )}
      {/* Side Drawer Form */}
      <IdeaDetailDrawer
        isOpen={drawerOpen}
        catalog={catalog}
        onOpenChange={setDrawerOpen}
        idea={editingIdea}
        existingIdeas={ideas}
        currentRole={currentRole}
        onSave={handleSaveDrawer}
        onAddComment={handleAddComment}
        onConvert={handleConvert}
      />

      {/* Alert konfirmasi hapus ide */}
      {deleteDialog}

      {/* Alert konfirmasi hapus massal */}
      <AlertDialog
        isOpen={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
      >
        <AlertDialog.Backdrop>
          <AlertDialog.Container>
            <AlertDialog.Dialog className="sm:max-w-[400px]">
              <AlertDialog.CloseTrigger />
              <AlertDialog.Header>
                <AlertDialog.Icon status="danger" />
                <AlertDialog.Heading>Hapus ide terpilih?</AlertDialog.Heading>
              </AlertDialog.Header>
              <AlertDialog.Body>
                <p className="text-sm text-muted">
                  {selectedIds.length} ide akan dihapus permanen dan tidak bisa
                  dikembalikan.
                </p>
              </AlertDialog.Body>
              <AlertDialog.Footer>
                <Button slot="close" variant="tertiary" onPress={() => setBulkDeleteOpen(false)}>
                  Batal
                </Button>
                <Button
                  variant="danger"
                  onPress={() => {
                    handleBulkDelete();
                    setBulkDeleteOpen(false);
                  }}
                >
                  Hapus
                </Button>
              </AlertDialog.Footer>
            </AlertDialog.Dialog>
          </AlertDialog.Container>
        </AlertDialog.Backdrop>
      </AlertDialog>

    </section>
  );
}
