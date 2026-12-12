import { makePreset } from './preset-kit';
import type { CharacterPreset } from './types';

const RED = '#c0272d';
const BLUE = '#1e4fb0';
const GOLD = '#e8b829';
const BLACK = '#16161f';
const GREEN = '#2f8f4e';
const WHITE = '#f4f4f4';
const SILVER = '#9aa4b2';
const COWL = '#2b2d3a';
const SKIN = '#f6cfb0';

export const DC_HEROES: readonly CharacterPreset[] = [
  makePreset({
    id: 'superman',
    name: 'Super-Homem',
    group: 'hero',
    universe: 'DC',
    base: { skin: SKIN, hair: BLACK, hairStyle: 'side_part', top: BLUE, topAccent: RED, bottom: BLUE, shoes: RED },
    gear: [
      { kind: 'cape', c1: RED, c2: '#8e1a20' },
      { kind: 'emblem', c1: RED, c2: GOLD, variant: 'diamond' },
      { kind: 'belt', c1: GOLD },
    ],
  }),
  makePreset({
    id: 'batman',
    name: 'Batman',
    group: 'hero',
    universe: 'DC',
    base: { skin: COWL, hair: COWL, hairStyle: 'bald', eyes: '#ffffff', top: '#3d4352', topAccent: '#2b2d3a', bottom: '#262a36', shoes: '#14141c' },
    gear: [
      { kind: 'cape', c1: '#1b1d28', c2: '#0f1018' },
      { kind: 'cowl', c1: COWL, variant: 'ears' },
      { kind: 'lowermask', c1: '#e8c3a4', variant: 'plain' },
      { kind: 'emblem', c1: GOLD, c2: '#14141c', variant: 'bat' },
      { kind: 'belt', c1: '#d9a82a', c2: GOLD },
      { kind: 'gauntlet', c1: '#14141c', c2: '#2b2d3a' },
    ],
  }),
  makePreset({
    id: 'wonder-woman',
    name: 'Mulher-Maravilha',
    group: 'hero',
    universe: 'DC',
    look: 'f',
    base: { hair: BLACK, hairStyle: 'long', top: RED, topAccent: GOLD, bottom: '#1e3f9a', bottomStyle: 'shorts', shoes: RED },
    gear: [
      { kind: 'tiara', c1: GOLD, c2: RED },
      { kind: 'emblem', c1: GOLD, variant: 'star' },
      { kind: 'belt', c1: GOLD },
      { kind: 'gauntlet', c1: '#cfd6e0', variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'flash',
    name: 'Flash',
    group: 'hero',
    universe: 'DC',
    base: { hair: '#eab894', hairStyle: 'bald', top: RED, topAccent: GOLD, bottom: RED, shoes: GOLD },
    gear: [
      { kind: 'cowl', c1: RED },
      { kind: 'helmet', c1: GOLD, variant: 'wings' },
      { kind: 'emblem', c1: GOLD, variant: 'bolt' },
      { kind: 'belt', c1: GOLD },
      { kind: 'gauntlet', c1: GOLD, variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'aquaman',
    name: 'Aquaman',
    group: 'hero',
    universe: 'DC',
    base: { skin: '#d9a07a', hair: '#e8c170', hairStyle: 'side_part', eyes: '#3b6ea5', top: '#e08a1e', topAccent: GREEN, bottom: GREEN, shoes: '#c9a227', facialHair: 'beard' },
    gear: [
      { kind: 'emblem', c1: '#c26a10', c2: '#e08a1e', variant: 'circle' },
      { kind: 'shoulders', c1: GREEN, c2: '#4fb872' },
      { kind: 'gauntlet', c1: '#c9a227' },
    ],
  }),
  makePreset({
    id: 'green-lantern',
    name: 'Lanterna Verde',
    group: 'hero',
    universe: 'DC',
    base: { hair: '#3f2c22', top: '#1f9a4a', topAccent: WHITE, bottom: '#1f9a4a', shoes: '#14141c' },
    gear: [
      { kind: 'eyemask', c1: '#1f9a4a' },
      { kind: 'emblem', c1: WHITE, c2: '#1f9a4a', variant: 'circle' },
      { kind: 'belt', c1: '#14141c' },
      { kind: 'gauntlet', c1: WHITE },
    ],
  }),
  makePreset({
    id: 'robin',
    name: 'Robin',
    group: 'hero',
    universe: 'DC',
    base: { hair: BLACK, hairStyle: 'spiky', top: RED, topAccent: GOLD, bottom: GREEN, shoes: GREEN },
    gear: [
      { kind: 'cape', c1: GOLD, c2: '#a98418' },
      { kind: 'eyemask', c1: '#14141c' },
      { kind: 'emblem', c1: GOLD, c2: RED, variant: 'letter' },
      { kind: 'belt', c1: GOLD },
      { kind: 'gauntlet', c1: GREEN },
    ],
  }),
  makePreset({
    id: 'batgirl',
    name: 'Batgirl',
    group: 'hero',
    universe: 'DC',
    look: 'f',
    base: { skin: '#3b2358', hair: '#3b2358', hairStyle: 'bald', eyes: '#ffffff', top: '#5a3a86', topAccent: '#2b2d3a', bottom: '#2b2d3a', shoes: '#14141c' },
    gear: [
      { kind: 'cape', c1: '#3b2358', c2: '#241438' },
      { kind: 'cowl', c1: '#3b2358', variant: 'ears' },
      { kind: 'lowermask', c1: '#e8c3a4', variant: 'plain' },
      { kind: 'emblem', c1: GOLD, c2: '#14141c', variant: 'bat' },
      { kind: 'belt', c1: '#d9a82a', c2: GOLD },
      { kind: 'gauntlet', c1: '#14141c', c2: GOLD },
    ],
  }),
  makePreset({
    id: 'supergirl',
    name: 'Supergirl',
    group: 'hero',
    universe: 'DC',
    look: 'f',
    base: { skin: SKIN, hair: '#e8c170', hairStyle: 'ponytail', top: BLUE, topAccent: GOLD, bottom: RED, bottomStyle: 'skirt', shoes: RED },
    gear: [
      { kind: 'cape', c1: RED, c2: '#8e1a20' },
      { kind: 'emblem', c1: RED, c2: GOLD, variant: 'diamond' },
      { kind: 'belt', c1: GOLD },
    ],
  }),
  makePreset({
    id: 'shazam',
    name: 'Shazam',
    group: 'hero',
    universe: 'DC',
    base: { hair: BLACK, hairStyle: 'side_part', top: RED, topAccent: GOLD, bottom: RED, shoes: WHITE },
    gear: [
      { kind: 'cape', c1: WHITE, c2: '#b8bcc8' },
      { kind: 'emblem', c1: GOLD, c2: RED, variant: 'bolt' },
      { kind: 'belt', c1: GOLD },
      { kind: 'shoulders', c1: GOLD },
      { kind: 'gauntlet', c1: WHITE, c2: GOLD },
    ],
  }),
  makePreset({
    id: 'cyborg',
    name: 'Ciborgue',
    group: 'hero',
    universe: 'DC',
    base: { skin: '#7a4a31', hair: '#7a4a31', hairStyle: 'bald', eyes: '#2a2f3a', top: '#5b6270', topAccent: '#c4ccd8', bottom: '#454b58', shoes: '#2b2f38' },
    gear: [
      { kind: 'cybereye', c1: '#ff3b30', c2: SILVER, variant: 'half' },
      { kind: 'cyberarm', c1: SILVER, c2: '#3aa6ff', variant: 'r' },
      { kind: 'shoulders', c1: SILVER, c2: '#ffffff' },
      { kind: 'emblem', c1: '#3aa6ff', c2: '#2a2f3a', variant: 'circle' },
    ],
  }),
];
