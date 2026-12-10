export const MAX_ROOM_IDS = 200;

export function toggleId(list: readonly string[], id: string): string[] {
  if (list.includes(id)) return list.filter((x) => x !== id);
  return [...list, id].slice(-MAX_ROOM_IDS);
}

export function isCollapsed(collapsed: ReadonlySet<string>, roomId: string, searching: boolean): boolean {
  return !searching && collapsed.has(roomId);
}
