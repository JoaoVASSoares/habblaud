import type { Appearance } from '../api';

export type GearKind =
  | 'cape'
  | 'cowl'
  | 'eyemask'
  | 'visor'
  | 'eyeglow'
  | 'gem'
  | 'emblem'
  | 'belt'
  | 'shoulders'
  | 'gauntlet'
  | 'helmet'
  | 'ears'
  | 'tiara'
  | 'headband'
  | 'antenna'
  | 'mouthgrid'
  | 'scar'
  | 'cyberarm'
  | 'cybereye'
  | 'tail'
  | 'lowermask';

export interface Gear {
  kind: GearKind;
  c1?: string;
  c2?: string;
  c3?: string;
  variant?: string;
}

export type CharacterGroup = 'hero' | 'villain' | 'edgerunner';

export type PresetBase = Omit<Appearance, 'lanyard' | 'gear' | 'look'>;

export interface CharacterPreset {
  id: string;
  name: string;
  group: CharacterGroup;
  universe: string;
  look: 'f' | 'm';
  base: PresetBase;
  gear: readonly Gear[];
}

export type CharacterMode = 'normal' | 'heroes' | 'villains' | 'both' | 'edgerunners' | 'all';

export const CHARACTER_MODES: readonly CharacterMode[] = ['normal', 'heroes', 'villains', 'both', 'edgerunners', 'all'];

export const MODE_GROUPS: Readonly<Record<CharacterMode, readonly CharacterGroup[]>> = {
  normal: [],
  heroes: ['hero'],
  villains: ['villain'],
  both: ['hero', 'villain'],
  edgerunners: ['edgerunner'],
  all: ['hero', 'villain', 'edgerunner'],
};
