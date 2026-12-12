import { makePreset } from './preset-kit';
import type { CharacterPreset } from './types';

const RED = '#c0272d';
const DARK_RED = '#8e1a20';
const BLUE = '#1e4fb0';
const NAVY = '#1f3c88';
const GOLD = '#e8b829';
const BLACK = '#16161f';
const WHITE = '#f4f4f4';
const SILVER = '#9aa4b2';
const GREEN = '#2f8f4e';
const PURPLE = '#6a3d8f';
const SKIN = '#f6cfb0';

export const MARVEL_HEROES: readonly CharacterPreset[] = [
  makePreset({
    id: 'spider-man',
    name: 'Homem-Aranha',
    group: 'hero',
    universe: 'Marvel',
    base: { skin: RED, hair: RED, hairStyle: 'bald', eyes: WHITE, top: RED, topAccent: BLUE, bottom: NAVY, shoes: RED },
    gear: [
      { kind: 'eyemask', c1: WHITE },
      { kind: 'emblem', c1: BLACK, variant: 'spider' },
      { kind: 'gauntlet', c1: NAVY, variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'iron-man',
    name: 'Homem de Ferro',
    group: 'hero',
    universe: 'Marvel',
    base: { skin: '#b3262d', hair: '#b3262d', hairStyle: 'bald', eyes: '#7fe8ff', top: '#b3262d', topAccent: GOLD, bottom: '#b3262d', shoes: GOLD },
    gear: [
      { kind: 'cowl', c1: '#b3262d' },
      { kind: 'lowermask', c1: GOLD, variant: 'plain' },
      { kind: 'visor', c1: GOLD, c2: '#9ff3ff' },
      { kind: 'emblem', c1: '#9ff3ff', c2: '#2a8fb0', variant: 'circle' },
      { kind: 'shoulders', c1: GOLD },
      { kind: 'gauntlet', c1: GOLD },
    ],
  }),
  makePreset({
    id: 'captain-america',
    name: 'Capitão América',
    group: 'hero',
    universe: 'Marvel',
    base: { skin: SKIN, hair: SKIN, hairStyle: 'bald', top: BLUE, topAccent: RED, bottom: NAVY, shoes: RED },
    gear: [
      { kind: 'cowl', c1: BLUE },
      { kind: 'helmet', c1: WHITE, variant: 'bigwings' },
      { kind: 'emblem', c1: WHITE, c2: RED, variant: 'star' },
      { kind: 'belt', c1: RED, c2: WHITE },
      { kind: 'gauntlet', c1: RED, variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'hulk',
    name: 'Hulk',
    group: 'hero',
    universe: 'Marvel',
    base: { skin: '#5ba84a', hair: '#1b2a18', hairStyle: 'buzz', eyes: '#c8f7b0', top: '#5ba84a', topAccent: '#4c8a3c', bottom: PURPLE, bottomStyle: 'shorts', shoes: '#4c8a3c' },
    gear: [
      { kind: 'shoulders', c1: '#5ba84a', c2: '#86d172', variant: 'big' },
      { kind: 'gauntlet', c1: '#4c8a3c', variant: 'bracer' },
      { kind: 'belt', c1: '#4a2a66' },
    ],
  }),
  makePreset({
    id: 'vision',
    name: 'Visão',
    group: 'hero',
    universe: 'Marvel',
    base: { skin: '#b8312f', hair: '#b8312f', hairStyle: 'bald', eyes: '#ffe36b', top: GREEN, topAccent: GOLD, bottom: '#27743f', shoes: GOLD },
    gear: [
      { kind: 'cape', c1: GOLD, c2: '#a98418' },
      { kind: 'helmet', c1: GREEN, c2: GOLD },
      { kind: 'gem', c1: '#ffd23f' },
      { kind: 'gauntlet', c1: GOLD, variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'thor',
    name: 'Thor',
    group: 'hero',
    universe: 'Marvel',
    base: { hair: '#e8c170', hairStyle: 'side_part', top: '#3a4358', topAccent: '#cfd6e0', bottom: '#3a2a22', shoes: '#4a2f1c', facialHair: 'beard' },
    gear: [
      { kind: 'cape', c1: RED, c2: DARK_RED },
      { kind: 'shoulders', c1: '#cfd6e0', c2: WHITE },
      { kind: 'emblem', c1: '#cfd6e0', c2: SILVER, variant: 'circle' },
      { kind: 'belt', c1: '#4a2f1c', c2: GOLD },
      { kind: 'gauntlet', c1: '#cfd6e0', variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'black-widow',
    name: 'Viúva Negra',
    group: 'hero',
    universe: 'Marvel',
    look: 'f',
    base: { hair: '#b3262d', hairStyle: 'ponytail', eyes: '#5a8a5a', top: '#1c1c26', topAccent: RED, bottom: '#1c1c26', shoes: '#14141c' },
    gear: [
      { kind: 'emblem', c1: RED, variant: 'hourglass' },
      { kind: 'belt', c1: '#8a6a2a', c2: GOLD },
      { kind: 'gauntlet', c1: '#3a3a48' },
    ],
  }),
  makePreset({
    id: 'hawkeye',
    name: 'Gavião Arqueiro',
    group: 'hero',
    universe: 'Marvel',
    base: { hair: '#6a4a2a', hairStyle: 'short', top: '#6a3da0', topAccent: '#1c1c26', bottom: '#2a2f3a', shoes: '#14141c', facialHair: 'stubble' },
    gear: [
      { kind: 'eyemask', c1: '#3a2060' },
      { kind: 'shoulders', c1: '#1c1c26' },
      { kind: 'belt', c1: '#4a2f1c' },
      { kind: 'gauntlet', c1: '#14141c', variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'black-panther',
    name: 'Pantera Negra',
    group: 'hero',
    universe: 'Marvel',
    base: { skin: '#34343f', hair: '#34343f', hairStyle: 'bald', eyes: WHITE, top: '#1c1c26', topAccent: '#cfd6e0', bottom: '#16161f', shoes: '#14141c' },
    gear: [
      { kind: 'cowl', c1: '#1c1c26' },
      { kind: 'ears', c1: '#1c1c26', variant: 'cat' },
      { kind: 'eyeglow', c1: WHITE, c2: '#14141c' },
      { kind: 'emblem', c1: '#e6ebf2', variant: 'chevron' },
      { kind: 'gauntlet', c1: '#cfd6e0', variant: 'claws' },
    ],
  }),
  makePreset({
    id: 'doctor-strange',
    name: 'Doutor Estranho',
    group: 'hero',
    universe: 'Marvel',
    base: { hair: '#2b2530', hairStyle: 'side_part', top: '#2f5fb5', topAccent: GOLD, bottom: '#2a2f3a', shoes: '#4a2f1c', facialHair: 'goatee' },
    gear: [
      { kind: 'cape', c1: RED, c2: DARK_RED },
      { kind: 'emblem', c1: '#2fbf5a', variant: 'diamond' },
      { kind: 'belt', c1: '#8a4a24', c2: GOLD },
      { kind: 'gauntlet', c1: RED, variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'wolverine',
    name: 'Wolverine',
    group: 'hero',
    universe: 'Marvel',
    base: { hair: BLACK, hairStyle: 'short', top: '#f2c94c', topAccent: '#2f5fb5', bottom: '#2f5fb5', shoes: '#f2c94c', facialHair: 'stubble' },
    gear: [
      { kind: 'ears', c1: BLACK, variant: 'bat' },
      { kind: 'shoulders', c1: '#2f5fb5' },
      { kind: 'belt', c1: RED },
      { kind: 'gauntlet', c1: '#e8eef5', variant: 'claws' },
    ],
  }),
  makePreset({
    id: 'cyclops',
    name: 'Ciclope',
    group: 'hero',
    universe: 'Marvel',
    base: { hair: '#6a4a2a', hairStyle: 'short', top: '#2f5fb5', topAccent: '#f2c94c', bottom: '#2f5fb5', shoes: '#f2c94c' },
    gear: [
      { kind: 'visor', c1: '#7a1519', c2: '#e0343a' },
      { kind: 'emblem', c1: '#f2c94c', c2: '#2f5fb5', variant: 'diamond' },
      { kind: 'belt', c1: '#f2c94c' },
      { kind: 'gauntlet', c1: '#f2c94c' },
    ],
  }),
  makePreset({
    id: 'storm',
    name: 'Tempestade',
    group: 'hero',
    universe: 'Marvel',
    look: 'f',
    base: { skin: '#7a4a31', hair: WHITE, hairStyle: 'ponytail', eyes: '#7fe8ff', top: '#14141c', topAccent: '#cfd6e0', bottom: '#14141c', shoes: '#14141c' },
    gear: [
      { kind: 'cape', c1: '#14141c', c2: '#0a0a10' },
      { kind: 'tiara', c1: '#cfd6e0', c2: '#7fe8ff' },
      { kind: 'eyeglow', c1: '#bff4ff', c2: '#7a4a31' },
      { kind: 'gauntlet', c1: '#cfd6e0', variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'captain-marvel',
    name: 'Capitã Marvel',
    group: 'hero',
    universe: 'Marvel',
    look: 'f',
    base: { hair: '#e8c170', hairStyle: 'ponytail', top: RED, topAccent: GOLD, bottom: BLUE, shoes: RED },
    gear: [
      { kind: 'headband', c1: GOLD },
      { kind: 'emblem', c1: GOLD, variant: 'star' },
      { kind: 'belt', c1: GOLD },
      { kind: 'gauntlet', c1: RED },
    ],
  }),
  makePreset({
    id: 'ant-man',
    name: 'Homem-Formiga',
    group: 'hero',
    universe: 'Marvel',
    base: { skin: '#8a8f9c', hair: '#8a8f9c', hairStyle: 'bald', eyes: '#7fe8ff', top: '#a8232c', topAccent: '#cfd6e0', bottom: '#8a1a22', shoes: '#14141c' },
    gear: [
      { kind: 'helmet', c1: '#a8232c', c2: '#cfd6e0' },
      { kind: 'antenna', c1: '#2a2f3a', c2: '#ffe36b' },
      { kind: 'visor', c1: '#2a2f3a', c2: '#7fe8ff' },
      { kind: 'shoulders', c1: '#8a8f9c' },
      { kind: 'belt', c1: '#14141c' },
    ],
  }),
  makePreset({
    id: 'scarlet-witch',
    name: 'Feiticeira Escarlate',
    group: 'hero',
    universe: 'Marvel',
    look: 'f',
    base: { hair: '#6a3a22', hairStyle: 'wavy', eyes: '#d1242a', top: '#b3262d', topAccent: '#8a1a22', bottom: '#6a1a22', shoes: '#5a1018' },
    gear: [
      { kind: 'cape', c1: '#7a1a20', c2: '#4a0e12' },
      { kind: 'tiara', c1: '#b3262d', c2: '#ff5a5a' },
      { kind: 'belt', c1: '#5a1018' },
      { kind: 'gauntlet', c1: '#ff5a5a' },
    ],
  }),
  makePreset({
    id: 'daredevil',
    name: 'Demolidor',
    group: 'hero',
    universe: 'Marvel',
    base: { hair: '#eab894', hairStyle: 'bald', eyes: WHITE, top: '#b3262d', topAccent: '#8a1a22', bottom: '#8a1a22', shoes: '#14141c' },
    gear: [
      { kind: 'cowl', c1: '#7a1519' },
      { kind: 'ears', c1: '#7a1519', variant: 'cat' },
      { kind: 'eyemask', c1: '#5a0f12' },
      { kind: 'emblem', c1: '#14141c', c2: '#b3262d', variant: 'circle' },
      { kind: 'belt', c1: '#14141c' },
      { kind: 'gauntlet', c1: '#14141c' },
    ],
  }),
  makePreset({
    id: 'deadpool',
    name: 'Deadpool',
    group: 'hero',
    universe: 'Marvel',
    base: { skin: '#b3262d', hair: '#b3262d', hairStyle: 'bald', eyes: WHITE, top: '#b3262d', topAccent: '#14141c', bottom: '#14141c', shoes: '#14141c' },
    gear: [
      { kind: 'eyemask', c1: '#14141c' },
      { kind: 'shoulders', c1: '#14141c' },
      { kind: 'belt', c1: '#8a6a2a', c2: '#cfd6e0' },
      { kind: 'gauntlet', c1: '#14141c', variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'star-lord',
    name: 'Senhor das Estrelas',
    group: 'hero',
    universe: 'Marvel',
    base: { hair: '#5a3a22', hairStyle: 'short', top: '#5a1018', topAccent: '#2a2f3a', bottom: '#2a2f3a', shoes: '#4a2f1c', accessory: 'headphones', accessoryColor: '#e8e8f0' },
    gear: [
      { kind: 'visor', c1: '#4a4f5e', c2: '#ff3b30' },
      { kind: 'lowermask', c1: '#6a6a78', variant: 'plain' },
      { kind: 'belt', c1: '#14141c', c2: GOLD },
      { kind: 'gauntlet', c1: '#14141c' },
    ],
  }),
];
