import type { ContextInfo } from './types';

export const CONTEXT_WINDOW_DEFAULT = 200_000;
export const CONTEXT_WINDOW_LARGE_RAW = 1_000_000;
export const CONTEXT_WINDOW_LARGE = 400_000;
export const CONTEXT_WARN_PERCENT = 50;
export const CONTEXT_HIGH_PERCENT = 80;
export const CONTEXT_BLOCKS = 8;

const clampPercent = (p: number): number => Math.min(100, Math.max(0, p));

export function contextLevel(percent: number): 'ok' | 'warn' | 'high' {
  if (percent < CONTEXT_WARN_PERCENT) return 'ok';
  return percent < CONTEXT_HIGH_PERCENT ? 'warn' : 'high';
}

export function contextBlocks(percent: number): number {
  const filled = Math.floor((Math.round(clampPercent(percent)) * CONTEXT_BLOCKS + 50) / 100);
  return Math.min(CONTEXT_BLOCKS, filled);
}

export function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${Math.round(n / 100_000) / 10}M`.replace('.0M', 'M');
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
  return String(Math.round(n));
}

export function effectiveWindow(size: number): number {
  return size >= CONTEXT_WINDOW_LARGE_RAW ? CONTEXT_WINDOW_LARGE : size;
}

export function contextWindowOf(model: string | undefined): number {
  return model?.includes('[1m]') ? CONTEXT_WINDOW_LARGE : CONTEXT_WINDOW_DEFAULT;
}

export function estimateContext(tokens: number, model: string | undefined): ContextInfo {
  const window = tokens > CONTEXT_WINDOW_DEFAULT ? CONTEXT_WINDOW_LARGE : contextWindowOf(model);
  return { percent: clampPercent(Math.round((tokens / window) * 100)), tokens, window, source: 'estimated' };
}
