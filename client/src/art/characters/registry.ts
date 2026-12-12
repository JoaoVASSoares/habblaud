import { hash32 } from '../../../../shared/hash';
import { ALL_PRESETS, presetById, presetsOf } from './index';
import { CHARACTER_MODES, type CharacterMode, type CharacterPreset } from './types';

export const STORAGE_KEY = 'habblaud:characters';
export const MAX_ENTRIES = 500;

interface StoredState {
  mode: CharacterMode;
  overrides: [number, string][];
  assigned: [number, string][];
}

let catalog: readonly CharacterPreset[] = ALL_PRESETS;
let mode: CharacterMode = 'normal';
const overrides = new Map<number, string>();
const assigned = new Map<number, string>();
const listeners = new Set<() => void>();
let activeSeeds: ReadonlySet<number> | null = null;

export function setCatalog(list: readonly CharacterPreset[]): void {
  catalog = list;
}

function getCatalog(): readonly CharacterPreset[] {
  return catalog;
}

function storage(): Pick<Storage, 'getItem' | 'setItem'> | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function isMode(value: unknown): value is CharacterMode {
  return typeof value === 'string' && CHARACTER_MODES.some((m) => m === value);
}

function readEntries(value: unknown, into: Map<number, string>): void {
  into.clear();
  if (!Array.isArray(value)) return;
  for (const entry of value.slice(-MAX_ENTRIES)) {
    if (!Array.isArray(entry)) continue;
    const [seed, id] = entry;
    if (typeof seed === 'number' && Number.isFinite(seed) && typeof id === 'string') into.set(seed, id);
  }
}

function load(): void {
  activeSeeds = null;
  mode = 'normal';
  overrides.clear();
  assigned.clear();
  let parsed: unknown;
  try {
    parsed = JSON.parse(storage()?.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    return;
  }
  if (typeof parsed !== 'object' || parsed === null) return;
  const record: Record<string, unknown> = { ...parsed };
  if (isMode(record.mode)) mode = record.mode;
  readEntries(record.overrides, overrides);
  readEntries(record.assigned, assigned);
}

function save(): void {
  const state: StoredState = { mode, overrides: [...overrides], assigned: [...assigned] };
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    return;
  }
}

function evictionCandidate(map: Map<number, string>): number | undefined {
  let oldest: number | undefined;
  for (const seed of map.keys()) {
    if (oldest === undefined) oldest = seed;
    if (!activeSeeds || !activeSeeds.has(seed)) return seed;
  }
  return oldest;
}

function remember(map: Map<number, string>, seed: number, id: string): void {
  map.delete(seed);
  map.set(seed, id);
  while (map.size > MAX_ENTRIES) {
    const victim = evictionCandidate(map);
    if (victim === undefined || victim === seed) break;
    map.delete(victim);
  }
}

function notify(): void {
  for (const listener of [...listeners]) listener();
}

function draw(seed: number, candidates: readonly CharacterPreset[]): CharacterPreset | undefined {
  const usage = new Map<string, number>();
  for (const [assignedSeed, id] of assigned) {
    if (activeSeeds && !activeSeeds.has(assignedSeed)) continue;
    usage.set(id, (usage.get(id) ?? 0) + 1);
  }
  const ranked = candidates
    .map((preset, index) => ({ preset, rank: hash32(String((seed ^ index) >>> 0)) }))
    .sort((a, b) => a.rank - b.rank);
  let best: CharacterPreset | undefined;
  let bestCount = Infinity;
  for (const { preset } of ranked) {
    const count = usage.get(preset.id) ?? 0;
    if (count < bestCount) {
      best = preset;
      bestCount = count;
    }
  }
  return best;
}

function setMode(next: CharacterMode): void {
  if (next === mode) return;
  mode = next;
  save();
  notify();
}

function getMode(): CharacterMode {
  return mode;
}

function setOverride(seed: number, id: string | null): void {
  if (id === null) {
    if (!overrides.delete(seed)) return;
  } else {
    if (overrides.get(seed) === id) return;
    remember(overrides, seed, id);
  }
  save();
  notify();
}

function getOverride(seed: number): string | undefined {
  return overrides.get(seed);
}

function resolvePreset(seed: number, pendingOverride?: string | null): CharacterPreset | undefined {
  const overrideId = pendingOverride === undefined ? overrides.get(seed) : (pendingOverride ?? undefined);
  const chosen = overrideId === undefined ? undefined : presetById(overrideId, catalog);
  if (chosen) return chosen;
  const candidates = presetsOf(mode, catalog);
  if (candidates.length === 0) return undefined;
  const previousId = assigned.get(seed);
  const previous = candidates.find((p) => p.id === previousId);
  if (previous) {
    assigned.delete(seed);
    assigned.set(seed, previous.id);
    return previous;
  }
  const picked = draw(seed, candidates);
  if (picked) {
    remember(assigned, seed, picked.id);
    save();
  }
  return picked;
}

function presetSignature(seed: number): string {
  return resolvePreset(seed)?.id ?? '';
}

function onChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function setActiveSeeds(seeds: Iterable<number>): void {
  activeSeeds = new Set(seeds);
}

function reload(): void {
  load();
}

load();

export const registry = {
  setMode,
  getCatalog,
  getMode,
  setOverride,
  getOverride,
  resolvePreset,
  presetSignature,
  onChange,
  setActiveSeeds,
  reload,
};
