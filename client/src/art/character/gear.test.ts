import { afterEach, describe, expect, it } from 'vitest';
import type { Appearance, Dir, Pose } from '../api';
import { ALL_PRESETS } from '../characters';
import { registry, setCatalog } from '../characters/registry';
import type { CharacterPreset, Gear } from '../characters/types';
import { appearanceFromSeed, appearanceFromSeedPlain, avatarCanvasPlain } from '../index';
import { ramp } from '../core/color';
import { vi } from 'vitest';
import { appearanceKey } from './appearance';
import { EMBLEM_VARIANTS } from './gear';
import { CHAR_H, CHAR_W, POSE_FRAMES, renderCharacter } from './render';

const BASE: Appearance = {
  skin: '#e8b48c',
  hair: '#2a2230',
  hairStyle: 'bald',
  eyes: '#3b6ea5',
  top: '#2f6f8f',
  topAccent: '#f0d060',
  topStyle: 'tshirt',
  bottom: '#24344a',
  shoes: '#1a1a22',
  accessory: 'none',
  accessoryColor: '#888888',
  lanyard: null,
  look: 'm',
};

const KIT: readonly Gear[] = [
  { kind: 'cape', c1: '#a03a5a' },
  { kind: 'emblem', c1: '#f0d060', variant: 'star' },
  { kind: 'gem', c1: '#5ad0a0' },
  { kind: 'visor', c1: '#30303a', c2: '#7fe0ff' },
];

const ALL_KINDS: readonly Gear[] = [
  ...KIT,
  { kind: 'cowl', c1: '#3a3f55', variant: 'ears' },
  { kind: 'eyemask', c1: '#202028' },
  { kind: 'eyeglow', c1: '#ff4040' },
  { kind: 'belt', c1: '#c8a040', c2: '#ffe080' },
  { kind: 'shoulders', c1: '#9aa4b2' },
  { kind: 'ears', c1: '#2b2d3a', variant: 'cat' },
  { kind: 'tiara', c1: '#e8c04a' },
  { kind: 'headband', c1: '#d1242a' },
  { kind: 'lowermask', c1: '#2b2d3a' },
  { kind: 'helmet', c1: '#d8d8e0', variant: 'horns' },
  { kind: 'helmet', c1: '#e8c04a', variant: 'wings' },
  { kind: 'gauntlet', c1: '#9aa4b2' },
  { kind: 'gauntlet', c1: '#9aa4b2', variant: 'bracer' },
  { kind: 'gauntlet', c1: '#e8eef5', variant: 'claws' },
  { kind: 'antenna', c1: '#cfd6e0', c2: '#ff4040' },
  { kind: 'cyberarm', c1: '#9aa4b2', variant: 'r' },
  { kind: 'cybereye', c1: '#ff3b30' },
  { kind: 'cybereye', c1: '#ff3b30', variant: 'half' },
  { kind: 'helmet', c1: '#14141c', c2: '#6a6f7c', variant: 'tophat' },
  { kind: 'scar', c1: '#c0272d', c2: '#f4f4f4', variant: 'smile' },
  { kind: 'scar', c1: '#8a5a8a', variant: 'half' },
  { kind: 'mouthgrid', c1: '#4a505c', c2: '#14141c' },
  { kind: 'eyeglow', c1: '#f4f4f4', variant: 'wide' },
  { kind: 'mouthgrid', c1: '#2a0a10', c2: '#f4f4f4', variant: 'fangs' },
  { kind: 'gauntlet', c1: '#d9b13a', variant: 'stones' },
  { kind: 'cape', c1: '#2f8f4e', c2: '#1b5a30', variant: 'wings' },
  { kind: 'tail', c1: '#8a8f9c', c2: '#ff3b30' },
  { kind: 'helmet', c1: '#f4f4f4', variant: 'bigwings' },
  { kind: 'scar', c1: '#5a3678', variant: 'ridges' },
  { kind: 'shoulders', c1: '#5ba84a', variant: 'big' },
];

const DIRS: readonly Dir[] = ['down', 'up', 'left', 'right'];

function poses(): Pose[] {
  return Object.keys(POSE_FRAMES).filter((k): k is Pose => k in POSE_FRAMES);
}

function pixels(a: Appearance, dir: Dir, pose: Pose = 'stand', frame = 0): Uint8ClampedArray {
  return renderCharacter({ appearance: a, dir, pose, frame }).buf.data;
}

function diffCount(x: Uint8ClampedArray, y: Uint8ClampedArray): number {
  let n = 0;
  for (let i = 0; i < x.length; i += 4) if (x[i] !== y[i] || x[i + 1] !== y[i + 1] || x[i + 2] !== y[i + 2] || x[i + 3] !== y[i + 3]) n++;
  return n;
}

function testPreset(id: string, gear: readonly Gear[]): CharacterPreset {
  const { lanyard: _l, look: _k, ...base } = BASE;
  return { id, name: id, group: 'hero', universe: 'Teste', look: 'f', base: { ...base, top: '#6a3a8a' }, gear };
}

afterEach(() => {
  registry.setOverride(901, null);
  setCatalog(ALL_PRESETS);
});

describe('peças de personagem (gear)', () => {
  it('GEAR-01: cada peça de capa, emblema, joia e visor muda o desenho em alguma pose ou vista e renderiza em todas', () => {
    const a: Appearance = { ...BASE, gear: KIT };
    for (const dir of DIRS) for (const pose of poses()) for (let frame = 0; frame < POSE_FRAMES[pose]; frame++) expect(() => renderCharacter({ appearance: a, dir, pose, frame })).not.toThrow();
    for (const [i, g] of KIT.entries()) {
      const without: Appearance = { ...BASE, gear: KIT.filter((_, j) => j !== i) };
      const drawn = DIRS.some((dir) => poses().some((pose) => diffCount(pixels(a, dir, pose), pixels(without, dir, pose)) > 0));
      expect(drawn, g.kind).toBe(true);
    }
  });

  it('GEAR-02: todas as peças juntas não lançam em nenhuma combinação', () => {
    const a: Appearance = { ...BASE, gear: ALL_KINDS };
    for (const dir of DIRS) for (const pose of poses()) for (let f = 0; f < POSE_FRAMES[pose]; f++) expect(() => renderCharacter({ appearance: a, dir, pose, frame: f, seated: true })).not.toThrow();
  });

  it('GEAR-03: cada peça muda o desenho de frente; peças de rosto não aparecem de costas', () => {
    for (const g of ALL_KINDS) {
      expect(diffCount(pixels(BASE, 'down'), pixels({ ...BASE, gear: [g] }, 'down')), g.kind).toBeGreaterThan(0);
    }
    for (const kind of ['visor', 'gem', 'eyeglow', 'eyemask', 'emblem'] as const) {
      const g = ALL_KINDS.find((x) => x.kind === kind);
      expect(g).toBeDefined();
      if (g) expect(diffCount(pixels(BASE, 'up'), pixels({ ...BASE, gear: [g] }, 'up')), kind).toBe(0);
    }
    expect(diffCount(pixels(BASE, 'up'), pixels({ ...BASE, gear: [{ kind: 'cape', c1: '#a03a5a' }] }, 'up'))).toBeGreaterThan(20);
    expect(diffCount(pixels(BASE, 'left'), pixels({ ...BASE, gear: [{ kind: 'cape', c1: '#a03a5a' }] }, 'left'))).toBeGreaterThan(5);
  });

  it('GEAR-03b: variantes grandes e de detalhe diferem das comuns', () => {
    const pairs: readonly (readonly [Gear, Gear])[] = [
      [{ kind: 'helmet', c1: '#f4f4f4', variant: 'wings' }, { kind: 'helmet', c1: '#f4f4f4', variant: 'bigwings' }],
      [{ kind: 'shoulders', c1: '#5ba84a' }, { kind: 'shoulders', c1: '#5ba84a', variant: 'big' }],
      [{ kind: 'scar', c1: '#5a3678' }, { kind: 'scar', c1: '#5a3678', variant: 'ridges' }],
    ];
    for (const [plain, variant] of pairs) {
      for (const dir of ['down', 'left'] as const) {
        expect(diffCount(pixels({ ...BASE, gear: [plain] }, dir), pixels({ ...BASE, gear: [variant] }, dir)), `${variant.kind}/${dir}`).toBeGreaterThan(0);
      }
    }
  });

  it('GEAR-04: cada variante de emblema desenha algo diferente', () => {
    const seen = new Set<string>();
    for (const variant of EMBLEM_VARIANTS) {
      const data = pixels({ ...BASE, gear: [{ kind: 'emblem', c1: '#f0d060', variant }] }, 'down');
      seen.add(Array.from(data).join(','));
    }
    expect(seen.size).toBe(EMBLEM_VARIANTS.length);
  });

  it('GEAR-11: as variantes de boca desenham diferente e somem de costas', () => {
    const grid = pixels({ ...BASE, gear: [{ kind: 'mouthgrid', c1: '#4a505c', c2: '#14141c' }] }, 'down');
    const fangs = pixels({ ...BASE, gear: [{ kind: 'mouthgrid', c1: '#4a505c', c2: '#14141c', variant: 'fangs' }] }, 'down');
    expect(diffCount(grid, fangs)).toBeGreaterThan(0);
    expect(diffCount(pixels(BASE, 'up'), pixels({ ...BASE, gear: [{ kind: 'mouthgrid', c1: '#4a505c' }] }, 'up'))).toBe(0);
  });

  it('GEAR-12: a cauda aparece de frente e de costas e acompanha o balanço da caminhada', () => {
    const tail: Appearance = { ...BASE, gear: [{ kind: 'tail', c1: '#8a8f9c', c2: '#ff3b30' }] };
    for (const dir of ['down', 'up', 'left'] as const) expect(diffCount(pixels(BASE, dir), pixels(tail, dir)), dir).toBeGreaterThan(0);
    const frames = POSE_FRAMES.walk;
    let moved = 0;
    for (let f = 1; f < frames; f++) {
      moved += diffCount(pixels(tail, 'down', 'walk', 0), pixels(tail, 'down', 'walk', f)) - diffCount(pixels(BASE, 'down', 'walk', 0), pixels(BASE, 'down', 'walk', f));
    }
    expect(moved).not.toBe(0);
  });

  it('GEAR-13: asas e manoplas de joias mudam o desenho em relação às versões comuns', () => {
    const plainCape = pixels({ ...BASE, gear: [{ kind: 'cape', c1: '#2f8f4e', c2: '#1b5a30' }] }, 'down');
    const wings = pixels({ ...BASE, gear: [{ kind: 'cape', c1: '#2f8f4e', c2: '#1b5a30', variant: 'wings' }] }, 'down');
    expect(diffCount(plainCape, wings)).toBeGreaterThan(0);
    const plainGlove = pixels({ ...BASE, gear: [{ kind: 'gauntlet', c1: '#d9b13a' }] }, 'down');
    const stones = pixels({ ...BASE, gear: [{ kind: 'gauntlet', c1: '#d9b13a', variant: 'stones' }] }, 'down');
    expect(diffCount(plainGlove, stones)).toBeGreaterThan(0);
  });

  it('GEAR-05: a capa acompanha o corpo sentado', () => {
    const cape: Appearance = { ...BASE, gear: [{ kind: 'cape', c1: '#a03a5a' }] };
    expect(diffCount(pixels(cape, 'up', 'stand'), pixels(cape, 'up', 'sit'))).toBeGreaterThan(0);
  });

  it('GEAR-06: aparência com gear gera chave de cache diferente da sem gear', () => {
    const plain = appearanceKey(BASE);
    expect(appearanceKey({ ...BASE, gear: KIT })).not.toBe(plain);
    expect(appearanceKey({ ...BASE, gear: [] })).toBe(plain);
    expect(appearanceKey({ ...BASE, gear: [{ kind: 'cape', c1: '#111111' }] })).not.toBe(appearanceKey({ ...BASE, gear: [{ kind: 'cape', c1: '#222222' }] }));
  });

  it('GEAR-07: appearanceFromSeed com preset usa o preset e mantém o crachá de subagente', () => {
    const preset = testPreset('teste-capa', KIT);
    setCatalog([preset]);
    registry.setOverride(901, preset.id);
    const sub = appearanceFromSeed(901, { sub: true, look: 'm' });
    expect(sub.lanyard).not.toBeNull();
    expect(sub.look).toBe('f');
    expect(sub.top).toBe('#6a3a8a');
    expect(sub.gear).toEqual(KIT);
    const main = appearanceFromSeed(901, {});
    expect(main.lanyard).toBeNull();
    const edited = appearanceFromSeed(901, { parts: { top: '#112233', shoes: undefined } });
    expect(edited.top).toBe('#112233');
    expect(edited.shoes).toBe(preset.base.shoes);
    expect(edited.gear).toEqual(KIT);
  });

  it('GEAR-08: sem preset, appearanceFromSeed continua o sorteio de sempre', () => {
    const a = appearanceFromSeed(902, { sub: true });
    expect(a.gear).toBeUndefined();
    expect(a.lanyard).not.toBeNull();
  });

  it('GEAR-09: cinto e emblema não cobrem as mãos de frente (type, sleep)', () => {
    const sk = ramp(BASE.skin, 0.07);
    const skin = new Set([sk.base, sk.lt, sk.dk, sk.hi, sk.dd].map((c) => c.toLowerCase()));
    const hex = (d: Uint8ClampedArray, i: number) => `#${[d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    const chest: Appearance = { ...BASE, gear: [{ kind: 'belt', c1: '#c8a040' }, { kind: 'emblem', c1: '#f0d060', variant: 'circle' }] };
    for (const pose of ['type', 'sleep'] as const) {
      for (let frame = 0; frame < POSE_FRAMES[pose]; frame++) {
        const plain = pixels(BASE, 'down', pose, frame);
        const geared = pixels(chest, 'down', pose, frame);
        let hands = 0;
        for (let y = 18; y < 28; y++) {
          for (let x = 0; x < CHAR_W; x++) {
            const i = (y * CHAR_W + x) * 4;
            if (plain[i + 3] === 0 || !skin.has(hex(plain, i))) continue;
            hands++;
            expect(hex(geared, i), `${pose}/${frame} (${x},${y})`).toBe(hex(plain, i));
          }
        }
        expect(hands).toBeGreaterThan(0);
      }
    }
  });

  it('GEAR-10: sorteio puro não consulta nem grava o registro de personagens', () => {
    const preset = testPreset('teste-puro', KIT);
    setCatalog([preset]);
    registry.setOverride(901, preset.id);
    const setItem = vi.fn();
    vi.stubGlobal('localStorage', { getItem: () => null, setItem });
    const resolve = vi.spyOn(registry, 'resolvePreset');
    try {
      const a = appearanceFromSeedPlain(901, { look: 'm' });
      expect(a.gear).toBeUndefined();
      expect(a.look).toBe('m');
      registry.setMode('heroes');
      setItem.mockClear();
      appearanceFromSeedPlain(77001);
      appearanceFromSeedPlain(77002, { sub: true });
      expect(resolve).not.toHaveBeenCalled();
      expect(setItem).not.toHaveBeenCalled();
    } finally {
      resolve.mockRestore();
      registry.setMode('normal');
      vi.unstubAllGlobals();
    }
  });

  it('GEAR-14: busto sem personagem pronto não consulta nem grava o registro', () => {
    const preset = testPreset('teste-busto', KIT);
    setCatalog([preset]);
    registry.setOverride(902, preset.id);
    registry.setMode('heroes');
    const setItem = vi.fn();
    vi.stubGlobal('localStorage', { getItem: () => null, setItem });
    const resolve = vi.spyOn(registry, 'resolvePreset');
    const signature = vi.spyOn(registry, 'presetSignature');
    vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => null }) });
    try {
      avatarCanvasPlain(902, { look: 'm', scale: 1 });
      avatarCanvasPlain(78001, { sub: true, scale: 2 });
      expect(resolve).not.toHaveBeenCalled();
      expect(signature).not.toHaveBeenCalled();
      expect(setItem).not.toHaveBeenCalled();
    } finally {
      resolve.mockRestore();
      signature.mockRestore();
      registry.setOverride(902, null);
      registry.setMode('normal');
      vi.unstubAllGlobals();
    }
  });
});
