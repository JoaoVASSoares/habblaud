import { makePreset } from './preset-kit';
import type { CharacterPreset } from './types';

const RED = '#c0272d';
const BLACK = '#16161f';
const GREEN = '#2f8f4e';
const WHITE = '#f4f4f4';
const PURPLE = '#6a2c8f';
const GOLD = '#e8b829';
const PALE = '#f2f0e8';
const SKIN = '#f6cfb0';

export const DC_VILLAINS: readonly CharacterPreset[] = [
  makePreset({
    id: 'joker',
    name: 'Coringa',
    group: 'villain',
    universe: 'DC',
    base: { skin: PALE, hair: '#2f9a3a', hairStyle: 'spiky', eyes: BLACK, top: PURPLE, topAccent: '#3aa655', topStyle: 'shirt_tie', bottom: '#4a2370', shoes: BLACK },
    gear: [
      { kind: 'scar', c1: RED, c2: WHITE, variant: 'smile' },
      { kind: 'shoulders', c1: PURPLE, c2: '#8a4ab0' },
      { kind: 'belt', c1: '#3aa655' },
      { kind: 'gauntlet', c1: WHITE, variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'harley-quinn',
    name: 'Arlequina',
    group: 'villain',
    universe: 'DC',
    look: 'f',
    base: { skin: PALE, hair: '#e8508f', hairStyle: 'pigtails', eyes: '#3b6ea5', top: RED, topAccent: '#1a2a5a', bottom: '#1a2a5a', bottomStyle: 'shorts', shoes: BLACK },
    gear: [
      { kind: 'eyemask', c1: BLACK },
      { kind: 'scar', c1: RED, c2: WHITE, variant: 'smile' },
      { kind: 'emblem', c1: BLACK, c2: RED, variant: 'diamond' },
      { kind: 'gauntlet', c1: BLACK, c2: RED },
      { kind: 'belt', c1: BLACK, c2: RED },
    ],
  }),
  makePreset({
    id: 'catwoman',
    name: 'Mulher-Gato',
    group: 'villain',
    universe: 'DC',
    look: 'f',
    base: { hair: '#2b2d3a', hairStyle: 'buzz', eyes: '#5a9a5a', top: '#2b2d3a', topAccent: '#3a3f55', bottom: '#2b2d3a', shoes: BLACK },
    gear: [
      { kind: 'ears', c1: '#3a3f55', variant: 'cat' },
      { kind: 'eyemask', c1: BLACK },
      { kind: 'belt', c1: '#8a6a2a', c2: GOLD },
      { kind: 'gauntlet', c1: BLACK, variant: 'claws' },
    ],
  }),
  makePreset({
    id: 'penguin',
    name: 'Pinguim',
    group: 'villain',
    universe: 'DC',
    base: { skin: '#e8d8d0', hair: '#e8d8d0', hairStyle: 'bald', top: BLACK, topAccent: WHITE, topStyle: 'shirt_tie', bottom: BLACK, shoes: BLACK, accessory: 'glasses', accessoryColor: '#cfd6e0' },
    gear: [
      { kind: 'helmet', c1: BLACK, c2: '#6a6f7c', variant: 'tophat' },
      { kind: 'emblem', c1: WHITE, c2: WHITE, variant: 'circle' },
      { kind: 'shoulders', c1: '#2b2d3a', c2: '#444455' },
    ],
  }),
  makePreset({
    id: 'bane',
    name: 'Bane',
    group: 'villain',
    universe: 'DC',
    base: { skin: '#a87a5a', hair: '#a87a5a', hairStyle: 'bald', eyes: WHITE, top: '#6a4a2a', topAccent: '#2a2f3a', topStyle: 'tshirt', bottom: '#3a3a3a', shoes: '#2a2f3a' },
    gear: [
      { kind: 'cowl', c1: '#6a4a2a' },
      { kind: 'lowermask', c1: '#5a5a64' },
      { kind: 'shoulders', c1: '#8a6a3a', c2: '#a98a5a' },
      { kind: 'belt', c1: '#2a2f3a' },
      { kind: 'gauntlet', c1: '#2a2f3a' },
    ],
  }),
  makePreset({
    id: 'two-face',
    name: 'Duas-Caras',
    group: 'villain',
    universe: 'DC',
    base: { skin: SKIN, hair: '#2b2530', hairStyle: 'side_part', top: '#d8d8e0', topAccent: '#5a3a86', topStyle: 'jacket', bottom: '#3a3a48', shoes: BLACK },
    gear: [
      { kind: 'scar', c1: '#8a5a8a', c2: '#5a3a6a', variant: 'half' },
      { kind: 'shoulders', c1: '#5a3a86', c2: '#7a5aa6' },
      { kind: 'gauntlet', c1: '#5a3a86', variant: 'r' },
      { kind: 'emblem', c1: GOLD, c2: '#a98418', variant: 'circle' },
    ],
  }),
  makePreset({
    id: 'riddler',
    name: 'Charada',
    group: 'villain',
    universe: 'DC',
    base: { hair: '#2b2530', hairStyle: 'short', top: GREEN, topAccent: BLACK, topStyle: 'jacket', bottom: GREEN, shoes: BLACK },
    gear: [
      { kind: 'helmet', c1: '#2a7a42', c2: BLACK, variant: 'tophat' },
      { kind: 'eyemask', c1: BLACK },
      { kind: 'emblem', c1: BLACK, variant: 'question' },
      { kind: 'gauntlet', c1: BLACK },
    ],
  }),
  makePreset({
    id: 'lex-luthor',
    name: 'Lex Luthor',
    group: 'villain',
    universe: 'DC',
    base: { skin: '#f0c8a0', hair: '#f0c8a0', hairStyle: 'bald', top: '#4a2c8a', topAccent: GREEN, bottom: GREEN, shoes: BLACK },
    gear: [
      { kind: 'shoulders', c1: GREEN, c2: '#3aa655' },
      { kind: 'emblem', c1: '#3aa655', c2: GREEN, variant: 'hourglass' },
      { kind: 'belt', c1: BLACK, c2: '#3aa655' },
      { kind: 'gauntlet', c1: GREEN, variant: 'bracer' },
    ],
  }),
  makePreset({
    id: 'darkseid',
    name: 'Darkseid',
    group: 'villain',
    universe: 'DC',
    base: { skin: '#8a8f9c', hair: '#8a8f9c', hairStyle: 'bald', eyes: '#ff2d2d', top: '#3a3f55', topAccent: '#cfd6e0', bottom: '#2f4a8a', shoes: '#4a4f5c' },
    gear: [
      { kind: 'cape', c1: '#2f4a8a', c2: '#1b2a52' },
      { kind: 'eyeglow', c1: '#ff2d2d' },
      { kind: 'shoulders', c1: '#4a4f5c', c2: '#7a8090' },
      { kind: 'emblem', c1: '#ff2d2d', c2: '#2a2f3a', variant: 'chevron' },
      { kind: 'belt', c1: '#4a4f5c' },
    ],
  }),
  makePreset({
    id: 'sinestro',
    name: 'Sinestro',
    group: 'villain',
    universe: 'DC',
    base: { skin: '#c1272d', hair: '#c1272d', hairStyle: 'bald', eyes: '#ffe36b', top: GOLD, topAccent: BLACK, bottom: GOLD, shoes: BLACK, facialHair: 'mustache' },
    gear: [
      { kind: 'eyeglow', c1: '#ffe36b' },
      { kind: 'emblem', c1: BLACK, c2: GOLD, variant: 'circle' },
      { kind: 'belt', c1: BLACK },
      { kind: 'shoulders', c1: BLACK, c2: '#3a3f55' },
      { kind: 'gauntlet', c1: BLACK },
    ],
  }),
  makePreset({
    id: 'deathstroke',
    name: 'Exterminador',
    group: 'villain',
    universe: 'DC',
    base: { skin: '#e87a1e', hair: '#e87a1e', hairStyle: 'bald', eyes: WHITE, top: '#e87a1e', topAccent: BLACK, bottom: '#2a2f3a', shoes: BLACK },
    gear: [
      { kind: 'cowl', c1: '#e87a1e' },
      { kind: 'eyemask', c1: BLACK },
      { kind: 'shoulders', c1: '#2a2f3a', c2: '#4a4f5c' },
      { kind: 'belt', c1: BLACK },
      { kind: 'gauntlet', c1: BLACK },
    ],
  }),
];
