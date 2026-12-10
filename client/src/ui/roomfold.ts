export const MAX_ROOM_IDS = 200;

export function toggleId(list: readonly string[], id: string): string[] {
  if (list.includes(id)) return list.filter((x) => x !== id);
  return [...list, id].slice(-MAX_ROOM_IDS);
}

export function isCollapsed(collapsed: ReadonlySet<string>, roomId: string, searching: boolean): boolean {
  return !searching && collapsed.has(roomId);
}

export function setCollapsed(list: readonly string[], ids: readonly string[], collapsed: boolean): string[] {
  const shown = new Set(ids);
  const rest = list.filter((id) => !shown.has(id));
  return collapsed ? [...rest, ...ids].slice(-MAX_ROOM_IDS) : rest;
}
