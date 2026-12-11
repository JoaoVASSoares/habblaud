import type { ArtifactItem } from "../../shared/types";

const PUBLISHING_TOOLS = new Set([
  "Artifact",
  "mcp__claude-artifacts__publish_version",
  "mcp__claude-artifacts__publish_files",
  "mcp__claude-artifacts__edit_version",
  "mcp__claude-artifacts__create_from_type",
]);
const ARTIFACT_URL = /^https:\/\/claude\.ai\/artifact\/[\w-]+$/;
const TITLE_MAX = 160;
export const MAX_ARTIFACTS = 30;

function jsonBlocks(content: unknown): Record<string, unknown>[] {
  const texts =
    typeof content === "string"
      ? [content]
      : Array.isArray(content)
        ? content.map((b) =>
            b && typeof (b as { text?: unknown }).text === "string"
              ? (b as { text: string }).text
              : "",
          )
        : [];
  const out: Record<string, unknown>[] = [];
  for (const t of texts) {
    if (!t.trimStart().startsWith("{")) continue;
    try {
      const v: unknown = JSON.parse(t);
      if (v && typeof v === "object") out.push(v as Record<string, unknown>);
    } catch {
      // texto que não é JSON: ignora
    }
  }
  return out;
}

/** O artefato que o resultado de uma ferramenta de publicação descreve (ou undefined se não for uma publicação). */
export function artifactFromResult(
  tool: string | undefined,
  content: unknown,
  at: number,
): ArtifactItem | undefined {
  if (!tool || !PUBLISHING_TOOLS.has(tool)) return undefined;
  for (const r of jsonBlocks(content)) {
    const url = typeof r.url === "string" ? r.url.trim() : "";
    if (!ARTIFACT_URL.test(url)) continue;
    const slug =
      typeof r.slug === "string" && r.slug
        ? r.slug
        : url.slice(url.lastIndexOf("/") + 1);
    const title =
      typeof r.title === "string"
        ? r.title.replace(/\s+/g, " ").trim().slice(0, TITLE_MAX)
        : "";
    const updated =
      typeof r.updated_at === "string" ? Date.parse(r.updated_at) : NaN;
    const item: ArtifactItem = {
      id: slug,
      title,
      url,
      shared: typeof r.read === "string" && r.read !== "owner",
      at: Number.isNaN(updated) ? at : updated,
    };
    if (typeof r.version === "string" && r.version) item.version = r.version;
    return item;
  }
  return undefined;
}

/** Acrescenta ou atualiza (pelo id) e deixa os mais recentes primeiro; um resultado sem título mantém o que já havia. */
export function mergeArtifact(
  list: ArtifactItem[],
  item: ArtifactItem,
): ArtifactItem[] {
  const prev = list.find((a) => a.id === item.id);
  const merged = { ...item, title: item.title || prev?.title || "" };
  return [merged, ...list.filter((a) => a.id !== item.id)].slice(
    0,
    MAX_ARTIFACTS,
  );
}
