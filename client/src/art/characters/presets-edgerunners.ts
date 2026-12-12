import { makePreset } from './preset-kit';
import type { CharacterPreset } from './types';

const UNIVERSE = 'Cyberpunk: Edgerunners';
const BLACK = '#14141c';
const CYAN = '#2ff0ff';
const MAGENTA = '#ff4fd8';
const RED = '#ff3b30';
const AMBER = '#ffb347';
const GREEN = '#2ecc71';
const STEEL = '#9aa4b2';
const SKIN = '#e8c3a4';

export const EDGERUNNERS: readonly CharacterPreset[] = [
  makePreset({
    id: 'david-martinez',
    name: 'David Martinez',
    group: 'edgerunner',
    universe: UNIVERSE,
    base: { skin: '#d9a07a', hair: '#2b2530', hairStyle: 'spiky', eyes: '#3b3b4a', top: '#f2e9c8', topAccent: '#e8b92a', topStyle: 'jacket', bottom: '#2c3e50', shoes: BLACK },
    gear: [{ kind: 'cybereye', c1: CYAN, c2: STEEL, variant: 'r' }, { kind: 'emblem', c1: RED, variant: 'circle' }],
  }),
  makePreset({
    id: 'lucy',
    name: 'Lucy',
    group: 'edgerunner',
    universe: UNIVERSE,
    look: 'f',
    base: { skin: '#f0d8c8', hair: '#e8ecf5', hairStyle: 'bob', eyes: '#7a8fb0', top: '#1c1c26', topAccent: MAGENTA, topStyle: 'jacket', bottom: '#1c1c26', bottomStyle: 'shorts', shoes: BLACK },
    gear: [{ kind: 'headband', c1: MAGENTA }, { kind: 'belt', c1: MAGENTA, c2: '#1c1c26' }],
  }),
  makePreset({
    id: 'maine',
    name: 'Maine',
    group: 'edgerunner',
    universe: UNIVERSE,
    base: { skin: '#7a4a31', hair: BLACK, hairStyle: 'buzz', eyes: '#2a2a2a', top: '#a8232c', topAccent: BLACK, topStyle: 'jacket', bottom: '#2a2f3a', shoes: BLACK, facialHair: 'beard' },
    gear: [{ kind: 'cyberarm', c1: '#c4ccd8', c2: RED }, { kind: 'shoulders', c1: '#7a1a20', c2: '#c4ccd8' }],
  }),
  makePreset({
    id: 'rebecca',
    name: 'Rebecca',
    group: 'edgerunner',
    universe: UNIVERSE,
    look: 'f',
    base: { skin: '#f6cfb0', hair: CYAN, hairStyle: 'pigtails', eyes: GREEN, top: '#f4f4f4', topAccent: '#ff4fa8', bottom: '#2a2f3a', bottomStyle: 'shorts', shoes: '#ff4fa8' },
    gear: [{ kind: 'belt', c1: '#ff4fa8', c2: '#2a2f3a' }, { kind: 'gauntlet', c1: '#ff4fa8', variant: 'bracer' }],
  }),
  makePreset({
    id: 'pilar',
    name: 'Pilar',
    group: 'edgerunner',
    universe: UNIVERSE,
    base: { skin: '#9a6444', hair: BLACK, hairStyle: 'mohawk', eyes: RED, top: '#3a3a48', topAccent: STEEL, bottom: '#2a2f3a', shoes: BLACK },
    gear: [{ kind: 'cybereye', c1: RED, c2: STEEL, variant: 'half' }, { kind: 'cyberarm', c1: STEEL, c2: RED }],
  }),
  makePreset({
    id: 'kiwi',
    name: 'Kiwi',
    group: 'edgerunner',
    universe: UNIVERSE,
    look: 'f',
    base: { skin: '#9a6444', hair: '#e8e8f0', hairStyle: 'short', eyes: AMBER, top: '#2c2c3a', topAccent: AMBER, bottom: '#2c2c3a', shoes: BLACK },
    gear: [{ kind: 'visor', c1: '#30303a', c2: AMBER }, { kind: 'emblem', c1: AMBER, variant: 'circle' }],
  }),
  makePreset({
    id: 'dorio',
    name: 'Dorio',
    group: 'edgerunner',
    universe: UNIVERSE,
    base: { skin: '#6a4a3a', hair: '#6a4a3a', hairStyle: 'bald', eyes: CYAN, top: '#3a3a48', topAccent: MAGENTA, topStyle: 'jacket', bottom: '#2a2f3a', shoes: BLACK },
    gear: [{ kind: 'visor', c1: '#30303a', c2: CYAN }, { kind: 'shoulders', c1: MAGENTA, c2: '#ff9cec' }],
  }),
  makePreset({
    id: 'falco',
    name: 'Falco',
    group: 'edgerunner',
    universe: UNIVERSE,
    base: { skin: '#d9a07a', hair: '#c9a227', hairStyle: 'ponytail', eyes: '#3b6ea5', top: '#5a3a22', topAccent: '#c9a227', topStyle: 'jacket', bottom: '#2a2f3a', shoes: BLACK, facialHair: 'goatee' },
    gear: [{ kind: 'cybereye', c1: AMBER, c2: STEEL, variant: 'l' }, { kind: 'belt', c1: '#8a6a2a', c2: '#c9a227' }],
  }),
  makePreset({
    id: 'faraday',
    name: 'Faraday',
    group: 'edgerunner',
    universe: UNIVERSE,
    base: { skin: '#5a3623', hair: '#5a3623', hairStyle: 'bald', eyes: AMBER, top: '#3a2f22', topAccent: '#e8b829', topStyle: 'jacket', bottom: '#2a2f3a', shoes: BLACK, facialHair: 'beard' },
    gear: [{ kind: 'cape', c1: '#3a2f22', c2: '#241c13' }, { kind: 'cybereye', c1: AMBER, c2: STEEL, variant: 'r' }],
  }),
  makePreset({
    id: 'adam-smasher',
    name: 'Adam Smasher',
    group: 'edgerunner',
    universe: UNIVERSE,
    base: { skin: '#8a8f9c', hair: '#8a8f9c', hairStyle: 'bald', eyes: '#ff2d2d', top: '#4a4f5c', topAccent: RED, bottom: '#3a3f4c', shoes: '#2b2f38' },
    gear: [
      { kind: 'eyeglow', c1: RED },
      { kind: 'mouthgrid', c1: '#5a5f6c', c2: BLACK },
      { kind: 'cyberarm', c1: '#8a8f9c', c2: RED },
      { kind: 'shoulders', c1: '#c4ccd8', c2: '#ffffff' },
      { kind: 'emblem', c1: RED, variant: 'circle' },
    ],
  }),
  makePreset({
    id: 'gloria',
    name: 'Gloria',
    group: 'edgerunner',
    universe: UNIVERSE,
    look: 'f',
    base: { skin: '#d9a07a', hair: '#2b2530', hairStyle: 'bun', eyes: '#3b3b4a', top: '#2f8f8f', topAccent: '#f4f4f4', topStyle: 'blouse', bottom: '#2a2f3a', shoes: BLACK },
    gear: [{ kind: 'cyberarm', c1: STEEL, c2: '#2f8f8f', variant: 'l' }],
  }),
  makePreset({
    id: 'meredith-stout',
    name: 'Meredith Stout',
    group: 'edgerunner',
    universe: UNIVERSE,
    look: 'f',
    base: { skin: '#f0d8c8', hair: '#2b2530', hairStyle: 'bob', eyes: '#3b6ea5', top: '#3a3f4c', topAccent: '#cfd6e0', topStyle: 'jacket', bottom: '#3a3f4c', bottomStyle: 'skirt', shoes: BLACK },
    gear: [{ kind: 'cybereye', c1: RED, c2: STEEL, variant: 'l' }, { kind: 'emblem', c1: '#8a1a22', variant: 'circle' }],
  }),
  makePreset({
    id: 'weak-kingsley',
    name: 'Weak Kingsley',
    group: 'edgerunner',
    universe: UNIVERSE,
    base: { skin: '#d9a07a', hair: '#9aa0aa', hairStyle: 'short', eyes: '#3b3b4a', top: '#6a4a2a', topAccent: '#c9a227', topStyle: 'jacket', bottom: '#2a2f3a', shoes: BLACK, facialHair: 'beard' },
    gear: [{ kind: 'cape', c1: '#4a3a22', c2: '#2e2414' }, { kind: 'scar', c1: '#b5735a', c2: '#b5735a' }, { kind: 'cyberarm', c1: STEEL, c2: CYAN, variant: 'l' }],
  }),
  makePreset({
    id: 'd',
    name: 'D',
    group: 'edgerunner',
    universe: UNIVERSE,
    base: { skin: '#e0c8b0', hair: '#8a5fd0', hairStyle: 'wavy', eyes: CYAN, top: '#1d2a26', topAccent: GREEN, topStyle: 'hoodie', bottom: BLACK, shoes: BLACK },
    gear: [{ kind: 'cyberarm', c1: '#1f9a58', c2: GREEN, variant: 'r' }, { kind: 'cybereye', c1: GREEN, c2: '#2a2f3a', variant: 'r' }],
  }),
  makePreset({
    id: 'roman-carax',
    name: 'Roman Carax',
    group: 'edgerunner',
    universe: UNIVERSE,
    base: { skin: '#f0d8c8', hair: BLACK, hairStyle: 'side_part', eyes: '#3b6ea5', top: '#8a1a22', topAccent: '#cfd6e0', topStyle: 'jacket', bottom: '#2a2f3a', shoes: BLACK },
    gear: [{ kind: 'cape', c1: '#2a2f3a', c2: '#181b22' }, { kind: 'lowermask', c1: '#2b2d3a', variant: 'plain' }],
  }),
  makePreset({
    id: 'talia-yang',
    name: 'Talia Yang',
    group: 'edgerunner',
    universe: UNIVERSE,
    look: 'f',
    base: { skin: SKIN, hair: AMBER, hairStyle: 'ponytail', eyes: '#3b6ea5', top: '#2a6a8a', topAccent: '#f4f4f4', bottom: '#2a2f3a', shoes: BLACK },
    gear: [{ kind: 'headband', c1: CYAN }, { kind: 'emblem', c1: CYAN, variant: 'circle' }],
  }),
];
