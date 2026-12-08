import { describe, expect, it } from 'vitest';
import { contextBlocks, contextLevel, contextWindowOf, estimateContext, formatTokens } from './context';

describe('contexto da sessão', () => {
  it('contextLevel muda em 50 e 80', () => {
    expect(contextLevel(49.9)).toBe('ok');
    expect(contextLevel(50)).toBe('warn');
    expect(contextLevel(79.9)).toBe('warn');
    expect(contextLevel(80)).toBe('high');
  });

  it('contextBlocks segue a barra da status line, de 0 a 8', () => {
    expect(contextBlocks(0)).toBe(0);
    expect(contextBlocks(62)).toBe(5);
    expect(contextBlocks(100)).toBe(8);
    expect(contextBlocks(150)).toBe(8);
    expect(contextBlocks(-5)).toBe(0);
  });

  it('formatTokens abrevia milhares e milhões', () => {
    expect(formatTokens(124_000)).toBe('124k');
    expect(formatTokens(1_000_000)).toBe('1M');
    expect(formatTokens(900)).toBe('900');
  });

  it('contextWindowOf usa 200k, ou 1M com [1m] no id do modelo', () => {
    expect(contextWindowOf(undefined)).toBe(200_000);
    expect(contextWindowOf('claude-opus-4[1m]')).toBe(1_000_000);
  });

  it('estimateContext marca como estimado e limita a 100%', () => {
    expect(estimateContext(124_000, undefined)).toEqual({ percent: 62, tokens: 124_000, window: 200_000, source: 'estimated' });
    expect(estimateContext(9e9, undefined).percent).toBe(100);
  });

  it('estimateContext: acima de 200k de tokens a janela só pode ser a de 1M', () => {
    expect(estimateContext(366_000, 'claude-sonnet-5-5')).toEqual({ percent: 37, tokens: 366_000, window: 1_000_000, source: 'estimated' });
  });
});
