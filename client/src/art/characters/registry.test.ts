import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MODE_GROUPS, modeOfGroups, toggleGroup } from './types';
import { registry, setCatalog, STORAGE_KEY } from './registry';
import type { CharacterGroup, CharacterPreset } from './types';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: vi.fn((k: string) => data.get(k) ?? null),
    setItem: vi.fn((k: string, v: string) => void data.set(k, v)),
    data,
  };
}

function preset(id: string, group: CharacterGroup): CharacterPreset {
  return {
    id,
    name: id,
    group,
    universe: 'Teste',
    look: 'm',
    base: {
      skin: '#f0c8a0',
      hair: '#222222',
      hairStyle: 'short',
      eyes: '#333333',
      top: '#3355aa',
      topAccent: '#ffffff',
      topStyle: 'tshirt',
      bottom: '#222244',
      shoes: '#111111',
      accessory: 'none',
      accessoryColor: '#000000',
    },
    gear: [],
  };
}

const CATALOG = [preset('alfa', 'hero'), preset('beta', 'hero'), preset('gama', 'hero'), preset('delta', 'villain')];

let storage: ReturnType<typeof memoryStorage>;

beforeEach(() => {
  storage = memoryStorage();
  vi.stubGlobal('localStorage', storage);
  setCatalog(CATALOG);
  registry.reload();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('registry de personagens', () => {
  it('getCatalog devolve o catálogo em uso', () => {
    expect(registry.getCatalog()).toBe(CATALOG);
  });

  it('CHAR-01: modo normal sem escolha manual não devolve preset', () => {
    expect(registry.getMode()).toBe('normal');
    expect(registry.resolvePreset(1)).toBeUndefined();
    expect(registry.presetSignature(1)).toBe('');
  });

  it('CHAR-02: modo heroes com 3 seeds devolve 3 heróis diferentes', () => {
    registry.setMode('heroes');
    const ids = [11, 22, 33].map((seed) => registry.resolvePreset(seed)?.id);
    expect(new Set(ids).size).toBe(3);
    for (const id of ids) expect(['alfa', 'beta', 'gama']).toContain(id);
  });

  it('CHAR-03: 4º seed repete o menos usado sem lançar', () => {
    registry.setMode('heroes');
    for (const seed of [11, 22, 33]) registry.resolvePreset(seed);
    const fourth = registry.resolvePreset(44);
    expect(fourth?.group).toBe('hero');
    const fifth = registry.resolvePreset(55);
    expect(fifth?.group).toBe('hero');
    expect(fifth?.id).not.toBe(fourth?.id);
  });

  it('CHAR-03b: só conta como usado quem ainda está ativo', () => {
    registry.setMode('heroes');
    for (const seed of [11, 22, 33]) registry.resolvePreset(seed);
    registry.setActiveSeeds([44, 55, 66]);
    const picks = [44, 55, 66].map((seed) => registry.resolvePreset(seed)?.id);
    expect(new Set(picks).size).toBe(3);
  });

  it('CHAR-03c: setActiveSeeds não mexe nas atribuições nem nas escolhas manuais', () => {
    registry.setMode('heroes');
    const first = registry.resolvePreset(11)?.id;
    registry.setOverride(99, 'delta');
    registry.setActiveSeeds([]);
    expect(registry.resolvePreset(11)?.id).toBe(first);
    expect(registry.resolvePreset(99)?.id).toBe('delta');
  });

  it('CHAR-04: mesmo seed devolve o mesmo preset depois de reload', () => {
    registry.setMode('heroes');
    const before = [11, 22, 33].map((seed) => registry.resolvePreset(seed)?.id);
    registry.reload();
    expect(registry.getMode()).toBe('heroes');
    expect([33, 11, 22].map((seed) => registry.resolvePreset(seed)?.id)).toEqual([before[2], before[0], before[1]]);
  });

  it('CHAR-05: escolha manual vence o sorteio e vale no modo normal', () => {
    registry.setMode('heroes');
    registry.setOverride(11, 'delta');
    expect(registry.getOverride(11)).toBe('delta');
    expect(registry.resolvePreset(11)?.id).toBe('delta');
    expect(registry.presetSignature(11)).toBe('delta');
    registry.setMode('normal');
    expect(registry.resolvePreset(11)?.id).toBe('delta');
    registry.setOverride(11, null);
    expect(registry.getOverride(11)).toBeUndefined();
    expect(registry.resolvePreset(11)).toBeUndefined();
  });

  it('CHAR-06: escolha manual com id inexistente é ignorada', () => {
    registry.setOverride(11, 'nao-existe');
    expect(registry.resolvePreset(11)).toBeUndefined();
    registry.setMode('heroes');
    expect(registry.resolvePreset(11)?.group).toBe('hero');
  });

  it('CHAR-07: JSON corrompido não lança e cai em normal', () => {
    storage = memoryStorage({ [STORAGE_KEY]: '{lixo' });
    vi.stubGlobal('localStorage', storage);
    expect(() => registry.reload()).not.toThrow();
    expect(registry.getMode()).toBe('normal');
    expect(registry.resolvePreset(11)).toBeUndefined();
  });

  it('CHAR-08: localStorage que lança não quebra o registro', () => {
    const blocked = () => {
      throw new Error('bloqueado');
    };
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked });
    expect(() => registry.reload()).not.toThrow();
    expect(() => registry.setMode('villains')).not.toThrow();
    expect(registry.resolvePreset(11)?.id).toBe('delta');
  });

  it('CHAR-09: onChange dispara em setMode e setOverride e para depois de cancelado', () => {
    const listener = vi.fn();
    const off = registry.onChange(listener);
    registry.setMode('both');
    registry.setOverride(11, 'alfa');
    expect(listener).toHaveBeenCalledTimes(2);
    off();
    registry.setMode('all');
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('CHAR-10: persiste no máximo 500 entradas por mapa, descartando as mais antigas sem uso recente', () => {
    registry.setMode('heroes');
    for (let seed = 1; seed <= 510; seed++) {
      registry.resolvePreset(seed);
      if (seed > 1) registry.setOverride(seed, 'alfa');
      if (seed === 400) registry.resolvePreset(1);
    }
    const saved: unknown = JSON.parse(storage.data.get(STORAGE_KEY) ?? 'null');
    expect(saved).toMatchObject({ mode: 'heroes' });
    const { overrides, assigned } = saved as { overrides: [number, string][]; assigned: [number, string][] };
    expect(overrides).toHaveLength(500);
    expect(assigned).toHaveLength(500);
    expect(overrides[0][0]).toBe(11);
    expect(assigned.at(-1)?.[0]).toBe(510);
    expect(assigned.some(([seed]) => seed === 1)).toBe(true);
    expect(assigned.some(([seed]) => seed === 2)).toBe(false);
  });

  it('CHAR-11: agente ativo mantém o preset depois de 600 outras atribuições', () => {
    registry.setMode('heroes');
    registry.setActiveSeeds([7]);
    const original = registry.resolvePreset(7)?.id;
    expect(original).toBeDefined();
    for (let seed = 1000; seed < 1600; seed++) registry.resolvePreset(seed);
    expect(registry.resolvePreset(7)?.id).toBe(original);
    registry.reload();
    expect(registry.resolvePreset(7)?.id).toBe(original);
  });
});

describe('combinação de grupos', () => {
  it('CHAR-12: cada combinação de grupos tem um modo, e o modo devolve os mesmos grupos', () => {
    const groups = ['hero', 'villain', 'edgerunner'] as const;
    for (let mask = 0; mask < 8; mask++) {
      const wanted = groups.filter((_, i) => mask & (1 << i));
      expect(MODE_GROUPS[modeOfGroups(wanted)]).toEqual(wanted);
    }
  });

  it('CHAR-13: ligar e desligar um grupo, e a ordem não importa', () => {
    expect(toggleGroup('normal', 'edgerunner')).toBe('edgerunners');
    expect(toggleGroup('edgerunners', 'hero')).toBe('heroes-edgerunners');
    expect(toggleGroup('heroes-edgerunners', 'villain')).toBe('all');
    expect(toggleGroup('all', 'hero')).toBe('villains-edgerunners');
    expect(toggleGroup('heroes', 'hero')).toBe('normal');
  });
});
