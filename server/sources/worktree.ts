import { statSync } from 'node:fs';
import { dirname, join } from 'node:path';

const CACHE_MS = 30_000;

export function isWorktree(dir: string): boolean | undefined {
  if (!dir) return undefined;
  let current = dir;
  for (;;) {
    try {
      const st = statSync(join(current, '.git'));
      return st.isFile() ? true : st.isDirectory() ? false : undefined;
    } catch {
      const parent = dirname(current);
      if (parent === current) return undefined;
      current = parent;
    }
  }
}

export class WorktreeCache {
  private entries = new Map<string, { at: number; value: boolean | undefined }>();

  lookup(dir: string, now: number): boolean | undefined {
    const hit = this.entries.get(dir);
    if (hit && now - hit.at < CACHE_MS) return hit.value;
    const value = isWorktree(dir);
    this.entries.set(dir, { at: now, value });
    return value;
  }
}
