import { readdirSync, readFileSync, statSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { effectiveWindow } from '../../shared/context';
import type { ContextInfo } from '../../shared/types';

const MAX_FILE_BYTES = 64 * 1024;
const STALE_AFTER_MS = 10 * 60_000;
const REMOVE_AFTER_MS = 24 * 3_600_000;

export interface ContextRecord {
  sessionId: string;
  info: ContextInfo;
  fetchedAt: number;
}

function num(v: unknown): number | undefined {
  return typeof v === 'number' && Number.isFinite(v) ? v : undefined;
}

export function parseContextFile(raw: string, now: number): ContextRecord | undefined {
  let j: unknown;
  try {
    j = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (!j || typeof j !== 'object' || Array.isArray(j)) return undefined;
  const r = j as Record<string, unknown>;
  const sessionId = typeof r.sessionId === 'string' ? r.sessionId.trim() : '';
  const percent = num(r.percent);
  const fetchedAt = num(r.fetchedAt);
  if (!sessionId || percent === undefined || fetchedAt === undefined) return undefined;
  const info: ContextInfo = { percent: Math.min(100, Math.max(0, percent)), source: 'exact' };
  const tokens = num(r.tokens);
  const window = num(r.window);
  if (tokens !== undefined) info.tokens = tokens;
  if (window !== undefined) info.window = effectiveWindow(window);
  const effort = typeof r.effort === 'string' ? r.effort.trim() : '';
  if (effort) info.effort = effort;
  return { sessionId, info, fetchedAt: Math.min(now, fetchedAt) };
}

export class ContextReader {
  private cache = new Map<string, { size: number; mtimeMs: number; parsed?: ContextRecord }>();

  constructor(readonly dir: string) {}

  read(now: number): ReadonlyMap<string, ContextInfo> {
    const out = new Map<string, ContextInfo>();
    let names: string[];
    try {
      names = readdirSync(this.dir);
    } catch {
      this.cache.clear();
      return out;
    }
    const seen = new Set<string>();
    for (const name of names) {
      if (!name.endsWith('.json')) continue;
      const path = join(this.dir, name);
      let size: number;
      let mtimeMs: number;
      try {
        const st = statSync(path);
        if (!st.isFile()) continue;
        size = st.size;
        mtimeMs = st.mtimeMs;
      } catch {
        continue;
      }
      if (now - mtimeMs > REMOVE_AFTER_MS) {
        try {
          unlinkSync(path);
        } catch {
          continue;
        }
        continue;
      }
      seen.add(path);
      const cached = this.cache.get(path);
      const unchanged = cached !== undefined && cached.size === size && cached.mtimeMs === mtimeMs;
      let parsed = unchanged ? cached.parsed : undefined;
      if (!unchanged) {
        if (size > MAX_FILE_BYTES) {
          this.cache.set(path, { size, mtimeMs });
          continue;
        }
        try {
          parsed = parseContextFile(readFileSync(path, 'utf8'), now);
        } catch {
          parsed = undefined;
        }
        if (parsed) this.cache.set(path, { size, mtimeMs, parsed });
        else parsed = cached?.parsed;
      }
      if (parsed && now - parsed.fetchedAt <= STALE_AFTER_MS) out.set(parsed.sessionId, parsed.info);
    }
    for (const path of [...this.cache.keys()]) if (!seen.has(path)) this.cache.delete(path);
    return out;
  }
}
