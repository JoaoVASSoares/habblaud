import { makePreset } from './preset-kit';
import type { CharacterPreset } from './types';

const RED = '#c0272d';
const BLACK = '#16161f';
const GREEN = '#2f8f4e';
const WHITE = '#f4f4f4';
const PURPLE = '#6a2c8f';
const GOLD = '#e8b829';
const STEEL = '#8a8f9c';
const SKIN = '#f6cfb0';

export const MARVEL_VILLAINS: readonly CharacterPreset[] = [
  makePreset({
    id: 'ultron',
    name: 'Ultron',
    group: 'villain',
    universe: 'Marvel',
    base: { skin: '#9aa4b2', hair: '#9aa4b2', hairStyle: 'bald', eyes: '#ff2d2d', top: '#5b6270', topAccent: '#ff3b30', bottom: '#454b58', shoes: '#2b2f38' },
    gear: [
      { kind: 'helmet', c1: '#6c7686', c2: '#c4ccd8', variant: 'crest' },
      { kind: 'eyeglow', c1: '#ff3b30' },
      { kind: 'mouthgrid', c1: '#6c7686', c2: '#14141c' },
      { kind: 'shoulders', c1: '#7b8594', c2: '#c4ccd8' },
      { kind: 'emblem', c1: '#ff3b30', c2: '#2a1015', variant: 'circle' },
      { kind: 'gauntlet', c1: '#454b58', c2: '#ff3b30', variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'thanos',
    name: 'Thanos',
    group: 'villain',
    universe: 'Marvel',
    base: { skin: '#8a5fb0', hair: '#8a5fb0', hairStyle: 'bald', eyes: '#ffb347', top: '#b8902a', topAccent: '#2c3a7a', bottom: '#2c3a7a', shoes: '#7a5a18' },
    gear: [
      { kind: 'scar', c1: '#5a3678', variant: 'ridges' },
      { kind: 'shoulders', c1: '#d9b13a', c2: '#f0d060' },
      { kind: 'gauntlet', c1: '#d9b13a', variant: 'stones' },
      { kind: 'belt', c1: '#d9b13a', c2: '#2c3a7a' },
    ],
  }),
  makePreset({
    id: 'magneto',
    name: 'Magneto',
    group: 'villain',
    universe: 'Marvel',
    base: { hair: '#cfd3dc', hairStyle: 'short', eyes: '#5a7ea8', top: PURPLE, topAccent: '#b3262d', bottom: '#4f2070', shoes: '#4f2070' },
    gear: [
      { kind: 'cape', c1: '#b3262d', c2: '#7a1a20' },
      { kind: 'helmet', c1: '#b3262d', c2: '#d9525a', variant: 'crest' },
      { kind: 'shoulders', c1: '#b3262d', c2: '#d9525a' },
      { kind: 'gauntlet', c1: '#b3262d', variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'loki',
    name: 'Loki',
    group: 'villain',
    universe: 'Marvel',
    base: { skin: '#f4e0d0', hair: '#14141c', hairStyle: 'side_part', eyes: GREEN, top: GREEN, topAccent: GOLD, bottom: '#14141c', shoes: '#14141c' },
    gear: [
      { kind: 'cape', c1: GREEN, c2: '#1b5a30' },
      { kind: 'helmet', c1: GOLD, c2: '#fff0a0', variant: 'horns' },
      { kind: 'shoulders', c1: GOLD, c2: '#fff0a0' },
      { kind: 'belt', c1: GOLD, c2: GREEN },
      { kind: 'gauntlet', c1: GOLD, variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'venom',
    name: 'Venom',
    group: 'villain',
    universe: 'Marvel',
    base: { skin: '#22222e', hair: '#22222e', hairStyle: 'bald', eyes: BLACK, top: '#22222e', topAccent: BLACK, bottom: '#22222e', shoes: BLACK },
    gear: [
      { kind: 'eyeglow', c1: WHITE, c2: BLACK, variant: 'wide' },
      { kind: 'mouthgrid', c1: '#3a0a14', c2: WHITE, variant: 'fangs' },
      { kind: 'emblem', c1: WHITE, variant: 'spider' },
      { kind: 'shoulders', c1: '#2e2e3c', c2: '#4a4a5c' },
      { kind: 'gauntlet', c1: '#2e2e3c', variant: 'claws' },
    ],
  }),
  makePreset({
    id: 'green-goblin',
    name: 'Duende Verde',
    group: 'villain',
    universe: 'Marvel',
    base: { skin: '#5ba84a', hair: '#5ba84a', hairStyle: 'bald', eyes: '#ffe36b', top: '#4a2c8a', topAccent: GREEN, bottom: GREEN, shoes: '#4a2c8a' },
    gear: [
      { kind: 'cowl', c1: '#4a2c8a', variant: 'ears' },
      { kind: 'eyeglow', c1: '#ffe36b' },
      { kind: 'shoulders', c1: GREEN, c2: '#5ba84a' },
      { kind: 'belt', c1: '#4a2c8a', c2: GOLD },
      { kind: 'gauntlet', c1: '#4a2c8a', variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'doctor-doom',
    name: 'Doutor Destino',
    group: 'villain',
    universe: 'Marvel',
    base: { skin: STEEL, hair: STEEL, hairStyle: 'bald', eyes: '#ffe36b', top: GREEN, topAccent: '#9aa4b2', bottom: GREEN, shoes: '#2a2f3a' },
    gear: [
      { kind: 'cape', c1: GREEN, c2: '#1b5a30' },
      { kind: 'cowl', c1: STEEL },
      { kind: 'eyemask', c1: '#2a2f3a' },
      { kind: 'lowermask', c1: STEEL, variant: 'plain' },
      { kind: 'helmet', c1: '#2a7a42', c2: '#9aa4b2', variant: 'dome' },
      { kind: 'shoulders', c1: '#9aa4b2', c2: '#cfd6e0' },
      { kind: 'belt', c1: '#9aa4b2', c2: GREEN },
    ],
  }),
  makePreset({
    id: 'red-skull',
    name: 'Caveira Vermelha',
    group: 'villain',
    universe: 'Marvel',
    base: { skin: '#c1272d', hair: '#c1272d', hairStyle: 'bald', eyes: BLACK, top: '#4a5a3a', topAccent: BLACK, topStyle: 'jacket', bottom: '#3a4a2a', shoes: BLACK },
    gear: [
      { kind: 'eyeglow', c1: '#0a0a0e', c2: '#0a0a0e' },
      { kind: 'mouthgrid', c1: '#e8dcc8', c2: BLACK },
      { kind: 'emblem', c1: BLACK, c2: '#8a1a22', variant: 'skull' },
      { kind: 'belt', c1: BLACK, c2: '#8a6a2a' },
      { kind: 'gauntlet', c1: BLACK, variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'doctor-octopus',
    name: 'Doutor Octopus',
    group: 'villain',
    universe: 'Marvel',
    base: { hair: '#6a4a2a', hairStyle: 'buzz', top: '#4a5a3a', topAccent: '#2a2f3a', bottom: '#4a5a3a', shoes: '#2a2f3a', accessory: 'sunglasses', accessoryColor: GOLD },
    gear: [
      { kind: 'tail', c1: STEEL, c2: '#ff3b30' },
      { kind: 'belt', c1: '#2a2f3a', c2: STEEL },
      { kind: 'gauntlet', c1: '#2a2f3a', variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'kingpin',
    name: 'Rei do Crime',
    group: 'villain',
    universe: 'Marvel',
    base: { skin: '#f0d8c8', hair: '#f0d8c8', hairStyle: 'bald', top: WHITE, topAccent: '#8a1a22', topStyle: 'shirt_tie', bottom: WHITE, shoes: BLACK },
    gear: [
      { kind: 'shoulders', c1: WHITE, c2: '#cfd6e0' },
      { kind: 'belt', c1: BLACK, c2: GOLD },
      { kind: 'gauntlet', c1: WHITE, c2: GOLD, variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'mystique',
    name: 'Mística',
    group: 'villain',
    universe: 'Marvel',
    look: 'f',
    base: { skin: '#3a86e0', hair: RED, hairStyle: 'long', eyes: '#ffe36b', top: WHITE, topAccent: '#3a86e0', bottom: WHITE, bottomStyle: 'skirt', shoes: '#3a86e0' },
    gear: [
      { kind: 'eyeglow', c1: '#ffe36b' },
      { kind: 'belt', c1: '#d1242a', c2: WHITE },
      { kind: 'emblem', c1: '#d1242a', variant: 'skull' },
    ],
  }),
  makePreset({
    id: 'sandman',
    name: 'Sandman',
    group: 'villain',
    universe: 'Marvel',
    base: { skin: '#d9b46a', hair: '#b8903a', hairStyle: 'buzz', eyes: '#5a3a1a', top: '#8a7a3a', topAccent: '#c9a227', topStyle: 'sweater', bottom: '#6a5a2a', shoes: '#4a3a1a' },
    gear: [
      { kind: 'shoulders', c1: '#d9b46a', c2: '#e8cf8a' },
      { kind: 'gauntlet', c1: '#d9b46a', c2: '#e8cf8a' },
      { kind: 'belt', c1: '#b8903a', c2: '#e8cf8a' },
    ],
  }),
  makePreset({
    id: 'vulture',
    name: 'Abutre',
    group: 'villain',
    universe: 'Marvel',
    base: { skin: '#d9b896', hair: '#d9b896', hairStyle: 'bald', eyes: '#5a7ea8', top: GREEN, topAccent: '#8a6a2a', bottom: '#2a2f3a', shoes: BLACK },
    gear: [
      { kind: 'cape', c1: GREEN, c2: '#1b5a30', variant: 'wings' },
      { kind: 'helmet', c1: GREEN, c2: '#8a6a2a', variant: 'dome' },
      { kind: 'visor', c1: '#2a2f3a', c2: '#7fe8ff' },
      { kind: 'belt', c1: '#8a6a2a', c2: GOLD },
      { kind: 'shoulders', c1: '#8a6a2a', c2: '#b08a3a' },
    ],
  }),
];
