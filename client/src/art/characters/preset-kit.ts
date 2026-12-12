import type { CharacterGroup, CharacterPreset, Gear, PresetBase } from './types';

export const DEFAULT_BASE: PresetBase = {
  skin: '#eab894',
  hair: '#2b2530',
  hairStyle: 'short',
  eyes: '#3b6ea5',
  top: '#888888',
  topAccent: '#cccccc',
  topStyle: 'tshirt',
  bottom: '#333333',
  shoes: '#222222',
  accessory: 'none',
  accessoryColor: '#888888',
  facialHair: 'none',
  bottomStyle: 'pants',
};

export interface PresetSpec {
  id: string;
  name: string;
  group: CharacterGroup;
  universe: string;
  look?: 'f' | 'm';
  base: Partial<PresetBase>;
  gear: readonly Gear[];
}

export function makePreset(spec: PresetSpec): CharacterPreset {
  return {
    id: spec.id,
    name: spec.name,
    group: spec.group,
    universe: spec.universe,
    look: spec.look ?? 'm',
    base: { ...DEFAULT_BASE, ...spec.base },
    gear: spec.gear,
  };
}
