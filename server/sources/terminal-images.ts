// Caminhos de imagens e vídeos citados numa entrada do terminal (prompt, entrada ou resultado de ferramenta): o navegador os
// mostra como miniatura ou player, buscando em /api/terminal/image. Só texto: quem confere o arquivo é a rota.
import { isAbsolute, join, normalize } from 'node:path';
import { VIDEO_EXTENSIONS } from '../../shared/media';

export const IMAGES_PER_ENTRY = 6;
const EXT = `(?:png|jpe?g|gif|webp|${VIDEO_EXTENSIONS.join('|')})`;
const ABSOLUTE = new RegExp(`(?:^|[\\s(\\["'→:=-])((?:/|[A-Za-z]:[\\\\/])[^\\n"'<>|*?\\]()]*?\\.${EXT})(?![\\w.])`, 'gi');
const LINKED = new RegExp(`\\(([^()\\s]+\\.${EXT})\\)`, 'gi');
const IS_IMAGE = new RegExp(`\\.${EXT}$`, 'i');

function resolveFrom(path: string, cwd: string | undefined): string | undefined {
  if (isAbsolute(path)) return normalize(path);
  return cwd ? normalize(join(cwd, path)) : undefined;
}

function lastStart(candidate: string): string {
  const cut = candidate.search(/\s\/(?!.*\s\/)/);
  return cut > 0 ? candidate.slice(cut + 1) : candidate;
}

export function imagePathsInText(text: string, cwd?: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(ABSOLUTE)) out.push(lastStart(m[1]));
  for (const m of text.matchAll(LINKED)) {
    const p = resolveFrom(m[1], cwd);
    if (p) out.push(p);
  }
  return out;
}

function stringValues(v: unknown, out: string[], depth = 0): void {
  if (typeof v === 'string') out.push(v);
  else if (depth < 4 && Array.isArray(v)) for (const x of v) stringValues(x, out, depth + 1);
  else if (depth < 4 && v && typeof v === 'object') for (const x of Object.values(v)) stringValues(x, out, depth + 1);
}

export function imagePathsInInput(input: unknown, cwd?: string): string[] {
  const values: string[] = [];
  stringValues(input, values);
  const out: string[] = [];
  for (const v of values) {
    const s = v.trim();
    if (s.length < 400 && !s.includes('\n') && IS_IMAGE.test(s)) {
      const p = resolveFrom(s, cwd);
      if (p) out.push(p);
    } else out.push(...imagePathsInText(s, cwd));
  }
  return out;
}

export function uniqueImages(paths: readonly string[]): string[] | undefined {
  const list = [...new Set(paths)].slice(0, IMAGES_PER_ENTRY);
  return list.length ? list : undefined;
}
