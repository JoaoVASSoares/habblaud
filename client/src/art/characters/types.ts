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

export type CharacterMode = 'normal' | 'heroes' | 'villains' | 'both' | 'edgerunners' | 'heroes-edgerunners' | 'villains-edgerunners' | 'all';

export const CHARACTER_MODES: readonly CharacterMode[] = ['normal', 'heroes', 'villains', 'both', 'edgerunners', 'heroes-edgerunners', 'villains-edgerunners', 'all'];

export const MODE_GROUPS: Readonly<Record<CharacterMode, readonly CharacterGroup[]>> = {
  normal: [],
  heroes: ['hero'],
  villains: ['villain'],
  both: ['hero', 'villain'],
  edgerunners: ['edgerunner'],
  'heroes-edgerunners': ['hero', 'edgerunner'],
  'villains-edgerunners': ['villain', 'edgerunner'],
  all: ['hero', 'villain', 'edgerunner'],
};

export function modeOfGroups(groups: readonly CharacterGroup[]): CharacterMode {
  return CHARACTER_MODES.find((m) => MODE_GROUPS[m].length === groups.length && MODE_GROUPS[m].every((g) => groups.includes(g))) ?? 'normal';
}

export function toggleGroup(mode: CharacterMode, group: CharacterGroup): CharacterMode {
  const current = MODE_GROUPS[mode];
  return modeOfGroups(current.includes(group) ? current.filter((g) => g !== group) : [...current, group]);
}
