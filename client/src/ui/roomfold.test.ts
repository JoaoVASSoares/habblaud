import { describe, expect, it } from 'vitest';
import { isCollapsed, MAX_ROOM_IDS, toggleId } from './roomfold';

describe('toggleId', () => {
  it('adiciona o que falta e remove o que já está', () => {
    expect(toggleId(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleId(['a', 'b'], 'a')).toEqual(['b']);
  });
  it('passando do teto, descarta os mais antigos', () => {
    const full = Array.from({ length: MAX_ROOM_IDS }, (_, i) => `r${i}`);
    const out = toggleId(full, 'novo');
    expect(out).toHaveLength(MAX_ROOM_IDS);
    expect(out[out.length - 1]).toBe('novo');
    expect(out).not.toContain('r0');
  });
});

describe('isCollapsed', () => {
  it('é verdadeiro só para sala recolhida', () => {
    expect(isCollapsed(new Set(['a']), 'a', false)).toBe(true);
    expect(isCollapsed(new Set(['a']), 'b', false)).toBe(false);
  });
  it('com busca ativa nada fica recolhido', () => {
    expect(isCollapsed(new Set(['a']), 'a', true)).toBe(false);
  });
});
