import { supabase } from "../../lib/supabase";
import type { AppProfile } from "../auth/AuthGate";
import type { IdeaCatalog } from "./catalog";
import type { ContentIdea, IdeaStoryboardFrame } from "./types";

type Row = Record<string, any>;

async function rows(table: string): Promise<Row[]> {
  const result: Row[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase.from(table).select("*").order("id", { ascending: true }).range(offset, offset + 999);
    if (error) throw error;
    result.push(...(data ?? []));
    if (!data || data.length < 1000) return result;
  }
}

export async function loadBankIdeData(): Promise<{ ideas: ContentIdea[]; catalog: IdeaCatalog }> {
  const [brands, profiles, campaigns, pillars, ideas, comments, history, frames] = await Promise.all([
    rows("brands"), rows("profiles"), rows("campaigns"), rows("content_pillars"),
    rows("content_ideas"), rows("idea_comments"), rows("idea_history"), rows("idea_storyboard_frames"),
  ]);
  const nameById = (items: Row[], id: string | null) =>
    items.find((item) => item.id === id)?.name ?? "";
  const catalog: IdeaCatalog = {
    brands: brands.filter((item) => item.is_active).map((item) => item.name),
    pics: profiles.filter((item) => item.is_active).map((item) => item.name),
    campaigns: campaigns.filter((item) => item.is_active).map((item) => ({
      brand: nameById(brands, item.brand_id), name: item.name,
    })),
    pillars: pillars.filter((item) => item.is_active).map((item) => item.name),
  };
  return {
    catalog,
    ideas: ideas.map((row): ContentIdea => ({
      id: row.id,
      title: row.title,
      brand: nameById(brands, row.brand_id),
      pillar: (nameById(pillars, row.pillar_id) || undefined) as ContentIdea["pillar"],
      platforms: row.platforms ?? [],
      format: row.format ?? undefined,
      priority: row.priority ?? undefined,
      objective: row.objective ?? undefined,
      campaign: nameById(campaigns, row.campaign_id) || undefined,
      source: row.source ?? undefined,
      tags: row.tags ?? [],
      persona: row.persona ?? undefined,
      audienceProblem: row.audience_problem ?? undefined,
      hook: row.hook ?? undefined,
      angle: row.angle ?? undefined,
      keyPoints: row.key_points ?? undefined,
      cta: row.cta ?? undefined,
      visualConcept: row.visual_concept ?? undefined,
      draftCaption: row.draft_caption ?? undefined,
      referenceLinks: row.reference_links ?? [],
      referenceNotes: row.reference_notes ?? undefined,
      pic: nameById(profiles, row.pic_id) || undefined,
      targetDate: row.target_date ?? undefined,
      relevanceScore: row.relevance_score ?? undefined,
      impactScore: row.impact_score ?? undefined,
      easeScore: row.ease_score ?? undefined,
      status: row.status,
      statusReason: row.status_reason ?? undefined,
      linkedContentId: row.linked_content_id ?? undefined,
      isArchived: row.is_archived,
      createdBy: nameById(profiles, row.created_by_id),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      comments: comments.filter((item) => item.idea_id === row.id).sort((a, b) => a.created_at.localeCompare(b.created_at)).map((item) => ({
        id: item.id, author: item.author_name, role: item.role, text: item.body, createdAt: item.created_at,
      })),
      history: history.filter((item) => item.idea_id === row.id).sort((a, b) => a.created_at.localeCompare(b.created_at)).map((item) => ({
        id: item.id, actor: item.actor_name, action: item.action,
        kind: item.kind ?? undefined, details: item.details ?? undefined, timestamp: item.created_at,
      })),
      storyboardFrames: frames.filter((item) => item.idea_id === row.id).map((item): IdeaStoryboardFrame => ({
        id: item.id, position: item.position, startSecond: item.start_second,
        endSecond: item.end_second, label: item.label, title: item.title,
        visualDescription: item.visual_description, voTitle: item.vo_title,
        voScript: item.vo_script, shot: item.shot, camera: item.camera,
        audio: item.audio, imageUrl: item.image_url ?? undefined, imageAlt: item.image_alt ?? undefined,
      })),
    })),
  };
}

async function lookupId(table: string, name?: string, brandId?: string): Promise<string | null> {
  if (!name) return null;
  let query = supabase.from(table).select("id").eq("name", name);
  if (brandId) query = query.eq("brand_id", brandId);
  const { data, error } = await query.single();
  if (error || !data) throw new Error(`${table}: pilihan “${name}” tidak ditemukan.`);
  return data.id;
}

export async function saveIdea(idea: Partial<ContentIdea>, profile: AppProfile, existingId?: string): Promise<string> {
  const brandId = await lookupId("brands", idea.brand);
  if (!brandId) throw new Error("Brand wajib dipilih.");
  const [picId, campaignId, pillarId] = await Promise.all([
    lookupId("profiles", idea.pic),
    lookupId("campaigns", idea.campaign, brandId),
    lookupId("content_pillars", idea.pillar),
  ]);
  const payload = {
    title: idea.title?.trim() ?? "",
    brand_id: brandId,
    pillar_id: pillarId,
    platforms: idea.platforms ?? [],
    format: idea.format ?? null,
    priority: idea.priority ?? null,
    objective: idea.objective ?? null,
    campaign_id: campaignId,
    source: idea.source ?? null,
    tags: idea.tags ?? [],
    persona: idea.persona ?? null,
    audience_problem: idea.audienceProblem ?? null,
    hook: idea.hook ?? null,
    angle: idea.angle ?? null,
    key_points: idea.keyPoints ?? null,
    cta: idea.cta ?? null,
    visual_concept: idea.visualConcept ?? null,
    draft_caption: idea.draftCaption ?? null,
    reference_links: idea.referenceLinks ?? [],
    reference_notes: idea.referenceNotes ?? null,
    pic_id: picId,
    target_date: idea.targetDate ?? null,
    relevance_score: idea.relevanceScore ?? null,
    impact_score: idea.impactScore ?? null,
    ease_score: idea.easeScore ?? null,
    status: idea.status ?? "Draft",
    status_reason: idea.statusReason ?? null,
    linked_content_id: idea.linkedContentId ?? null,
    is_archived: idea.isArchived ?? false,
  };
  const query = existingId
    ? supabase.from("content_ideas").update(payload).eq("id", existingId)
    : supabase.from("content_ideas").insert({ ...payload, created_by_id: profile.id });
  const { data, error } = await query.select("id").single();
  if (error) throw error;
  return data.id;
}

export async function deleteIdeas(ids: string[]) {
  const { error } = await supabase.from("content_ideas").delete().in("id", ids);
  if (error) throw error;
}

export async function addComment(ideaId: string, text: string, profile: AppProfile) {
  const { error } = await supabase.from("idea_comments").insert({
    idea_id: ideaId, author_id: profile.id, author_name: profile.name, role: profile.role, body: text.trim(),
  });
  if (error) throw error;
}

export async function replaceStoryboard(ideaId: string, frames: IdeaStoryboardFrame[]) {
  const { error } = await supabase.rpc("replace_idea_storyboard_frames", { p_idea_id: ideaId, p_frames: frames });
  if (error) throw error;
}

export async function addCatalogOption(kind: "campaign" | "pillar", name: string, brand?: string) {
  const { error } = kind === "campaign"
    ? await supabase.from("campaigns").insert({ name, brand_id: await lookupId("brands", brand) })
    : await supabase.from("content_pillars").insert({ name });
  if (error) throw error;
}

export async function addMasterRecord(kind: "brand" | "pic", name: string) {
  const table = kind === "brand" ? "brands" : "profiles";
  const { error } = await supabase.from(table).insert({ name: name.trim() });
  if (error) throw error;
}

export async function updateIdeas(ids: string[], changes: Partial<ContentIdea>) {
  const patch: Record<string, unknown> = {};
  if (changes.status) patch.status = changes.status;
  if (changes.priority) patch.priority = changes.priority;
  if (changes.pic) {
    patch.pic_id = await lookupId("profiles", changes.pic);
  }
  const { error } = await supabase.from("content_ideas").update(patch).in("id", ids);
  if (error) throw error;
}
