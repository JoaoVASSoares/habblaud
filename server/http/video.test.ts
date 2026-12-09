import { describe, expect, it } from 'vitest';
import { parseRange } from './video';

describe('parseRange', () => {
  it('sem cabeçalho devolve o arquivo inteiro', () => {
    expect(parseRange(undefined, 100)).toBeUndefined();
  });

  it('lê início e fim, início aberto e sufixo', () => {
    expect(parseRange('bytes=10-19', 100)).toEqual({ start: 10, end: 19 });
    expect(parseRange('bytes=90-', 100)).toEqual({ start: 90, end: 99 });
    expect(parseRange('bytes=-10', 100)).toEqual({ start: 90, end: 99 });
  });

  it('limita o fim ao tamanho do arquivo', () => {
    expect(parseRange('bytes=0-999', 100)).toEqual({ start: 0, end: 99 });
    expect(parseRange('bytes=-500', 100)).toEqual({ start: 0, end: 99 });
  });

  it('recusa intervalos fora do arquivo ou malformados', () => {
    expect(parseRange('bytes=100-', 100)).toBe('invalid');
    expect(parseRange('bytes=20-10', 100)).toBe('invalid');
    expect(parseRange('bytes=-', 100)).toBe('invalid');
    expect(parseRange('bytes=-0', 100)).toBe('invalid');
    expect(parseRange('bytes=0-1', 0)).toBe('invalid');
  });

  it('vários intervalos viram resposta inteira', () => {
    expect(parseRange('bytes=0-1,5-6', 100)).toBeUndefined();
  });
});
