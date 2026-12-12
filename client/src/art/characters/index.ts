import { DC_HEROES } from './presets-dc-heroes';
import { EDGERUNNERS } from './presets-edgerunners';
import { DC_VILLAINS } from './presets-dc-villains';
import { MARVEL_HEROES } from './presets-marvel-heroes';
import { MARVEL_VILLAINS } from './presets-marvel-villains';
import { MODE_GROUPS, type CharacterMode, type CharacterPreset } from './types';

export type { CharacterGroup, CharacterMode, CharacterPreset, Gear, GearKind, PresetBase } from './types';
export { CHARACTER_MODES } from './types';

export const ALL_PRESETS: readonly CharacterPreset[] = [...DC_HEROES, ...MARVEL_HEROES, ...DC_VILLAINS, ...MARVEL_VILLAINS, ...EDGERUNNERS];

export function presetById(id: string, list: readonly CharacterPreset[] = ALL_PRESETS): CharacterPreset | undefined {
  return list.find((p) => p.id === id);
}

export function presetsOf(mode: CharacterMode, list: readonly CharacterPreset[] = ALL_PRESETS): readonly CharacterPreset[] {
  const groups = MODE_GROUPS[mode];
  return list.filter((p) => groups.includes(p.group));
}
