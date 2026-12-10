import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { tempDir } from '../test/fixtures';
import { isWorktree, WorktreeCache } from './worktree';

describe('isWorktree', () => {
  let tmp: ReturnType<typeof tempDir>;
  beforeEach(() => {
    tmp = tempDir();
  });
  afterEach(() => tmp.cleanup());

  it('.git como pasta é o repositório principal', () => {
    mkdirSync(join(tmp.dir, '.git'));
    expect(isWorktree(tmp.dir)).toBe(false);
  });

  it('.git como arquivo é um worktree', () => {
    writeFileSync(join(tmp.dir, '.git'), 'gitdir: /repo/.git/worktrees/x\n');
    expect(isWorktree(tmp.dir)).toBe(true);
  });

  it('subpasta do projeto sobe até o .git', () => {
    writeFileSync(join(tmp.dir, '.git'), 'gitdir: /repo/.git/worktrees/x\n');
    mkdirSync(join(tmp.dir, 'a', 'b'), { recursive: true });
    expect(isWorktree(join(tmp.dir, 'a', 'b'))).toBe(true);
  });

  it('sem .git em nenhum ancestral, ou pasta inexistente, não sabe dizer', () => {
    expect(isWorktree(join(tmp.dir, 'nao-existe', 'x'))).toBeUndefined();
    expect(isWorktree('')).toBeUndefined();
  });
});

describe('WorktreeCache', () => {
  it('reaproveita o resultado por 30 s e relê depois', () => {
    const tmp = tempDir();
    try {
      mkdirSync(join(tmp.dir, '.git'));
      const cache = new WorktreeCache();
      expect(cache.lookup(tmp.dir, 0)).toBe(false);
      rmSync(join(tmp.dir, '.git'), { recursive: true });
      writeFileSync(join(tmp.dir, '.git'), 'gitdir: /repo/.git/worktrees/x\n');
      expect(cache.lookup(tmp.dir, 29_000)).toBe(false);
      expect(cache.lookup(tmp.dir, 31_000)).toBe(true);
    } finally {
      tmp.cleanup();
    }
  });
});
