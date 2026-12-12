import { describe, expect, it } from 'vitest';
import type { Appearance, Dir, Pose } from '../api';
import { POSE_FRAMES, renderCharacter } from '../character/render';
import { ALL_PRESETS, presetsOf } from './index';
import type { CharacterPreset } from './types';

const HEX = /^#[0-9a-f]{6}$/i;
const DIRS: readonly Dir[] = ['down', 'up', 'left', 'right'];
const COLOR_KEYS = ['skin', 'hair', 'eyes', 'top', 'topAccent', 'bottom', 'shoes', 'accessoryColor'] as const;

function appearanceOf(p: CharacterPreset): Appearance {
  return { ...p.base, lanyard: null, gear: p.gear, look: p.look };
}

function poses(): Pose[] {
  return Object.keys(POSE_FRAMES).filter((k): k is Pose => k in POSE_FRAMES);
}

describe('personagens prontos', () => {
  it('PRESET-01: ids únicos e nomes preenchidos', () => {
    const ids = ALL_PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of ALL_PRESETS) expect(p.name.trim(), p.id).not.toBe('');
  });

  it('PRESET-02: look f ou m, cores #rrggbb e grupo válido', () => {
    for (const p of ALL_PRESETS) {
      expect(['f', 'm'], p.id).toContain(p.look);
      expect(['hero', 'villain', 'edgerunner'], p.id).toContain(p.group);
      for (const k of COLOR_KEYS) expect(p.base[k], `${p.id}.${k}`).toMatch(HEX);
      for (const g of p.gear) for (const c of [g.c1, g.c2, g.c3]) if (c !== undefined) expect(c, `${p.id}.${g.kind}`).toMatch(HEX);
    }
  });

  it('PRESET-03: renderiza em toda pose e vista sem lançar', () => {
    for (const p of ALL_PRESETS) {
      const a = appearanceOf(p);
      for (const dir of DIRS) {
        for (const pose of poses()) {
          for (let frame = 0; frame < POSE_FRAMES[pose]; frame++) {
            expect(() => renderCharacter({ appearance: a, dir, pose, frame }), `${p.id}/${dir}/${pose}`).not.toThrow();
          }
        }
      }
    }
  });

  it('PRESET-03b: cada peça de cada preset muda o desenho em alguma vista ou pose', () => {
    const pixels = (a: Appearance, dir: Dir, pose: Pose) => renderCharacter({ appearance: a, dir, pose, frame: 0 }).buf.data;
    const differs = (x: Uint8ClampedArray, y: Uint8ClampedArray) => x.some((v, i) => v !== y[i]);
    for (const p of ALL_PRESETS) {
      const full = appearanceOf(p);
      for (const [i, g] of p.gear.entries()) {
        const without: Appearance = { ...full, gear: p.gear.filter((_, j) => j !== i) };
        const drawn = DIRS.some((dir) => poses().some((pose) => differs(pixels(full, dir, pose), pixels(without, dir, pose))));
        expect(drawn, `${p.id}/${g.kind}${g.variant ? `:${g.variant}` : ''}`).toBe(true);
      }
    }
  });

  it('PRESET-04: heróis da DC (11) com os ids esperados', () => {
    const dc = presetsOf('heroes').filter((p) => p.universe === 'DC');
    expect(dc).toHaveLength(11);
    expect(dc.map((p) => p.id).sort()).toEqual(
      ['superman', 'batman', 'wonder-woman', 'flash', 'aquaman', 'green-lantern', 'robin', 'batgirl', 'supergirl', 'shazam', 'cyborg'].sort(),
    );
  });

  it('PRESET-06: heróis da Marvel (19) com os ids esperados', () => {
    const marvel = presetsOf('heroes').filter((p) => p.universe === 'Marvel');
    expect(marvel).toHaveLength(19);
    expect(marvel.map((p) => p.id).sort()).toEqual(
      [
        'spider-man', 'iron-man', 'captain-america', 'hulk', 'vision', 'thor', 'black-widow', 'hawkeye', 'black-panther', 'doctor-strange',
        'wolverine', 'cyclops', 'storm', 'captain-marvel', 'ant-man', 'scarlet-witch', 'daredevil', 'deadpool', 'star-lord',
      ].sort(),
    );
  });

  it('PRESET-07: vilões da DC (11) com os ids esperados', () => {
    const dc = presetsOf('villains').filter((p) => p.universe === 'DC');
    expect(dc).toHaveLength(11);
    expect(dc.map((p) => p.id).sort()).toEqual(
      ['joker', 'harley-quinn', 'catwoman', 'penguin', 'bane', 'two-face', 'riddler', 'lex-luthor', 'darkseid', 'sinestro', 'deathstroke'].sort(),
    );
  });

  it('PRESET-08: vilões da Marvel (13) com os ids esperados', () => {
    const marvel = presetsOf('villains').filter((p) => p.universe === 'Marvel');
    expect(marvel).toHaveLength(13);
    expect(marvel.map((p) => p.id).sort()).toEqual(
      ['ultron', 'thanos', 'magneto', 'loki', 'venom', 'green-goblin', 'doctor-doom', 'red-skull', 'doctor-octopus', 'kingpin', 'mystique', 'sandman', 'vulture'].sort(),
    );
  });

  it('PRESET-09: Edgerunners (16) com os ids esperados', () => {
    const list = presetsOf('edgerunners');
    expect(list).toHaveLength(16);
    expect(list.every((p) => p.group === 'edgerunner' && p.universe === 'Cyberpunk: Edgerunners')).toBe(true);
    expect(list.map((p) => p.id).sort()).toEqual(
      [
        'david-martinez', 'lucy', 'maine', 'rebecca', 'pilar', 'kiwi', 'dorio', 'falco', 'faraday', 'adam-smasher', 'gloria', 'meredith-stout',
        'weak-kingsley', 'd', 'roman-carax', 'talia-yang',
      ].sort(),
    );
  });

  it('PRESET-10: são 70 personagens prontos', () => {
    expect(ALL_PRESETS.length).toBe(70);
  });

  it('PRESET-05: cada personagem pronto tem aparência própria', () => {
    const sortedBase = (p: CharacterPreset) => Object.entries(p.base).sort(([a], [b]) => a.localeCompare(b));
    const sortedGear = (p: CharacterPreset) => p.gear.map((g) => Object.entries(g).sort(([a], [b]) => a.localeCompare(b)));
    const keys = ALL_PRESETS.map((p) => JSON.stringify([sortedBase(p), sortedGear(p)]));
    expect(new Set(keys).size).toBe(keys.length);
  });
});
