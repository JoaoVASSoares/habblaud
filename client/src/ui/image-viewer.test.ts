import { describe, expect, it } from 'vitest';
import { wrapIndex } from './image-viewer';

describe('wrapIndex', () => {
  it('dá a volta nas duas pontas', () => {
    expect(wrapIndex(3, 3)).toBe(0);
    expect(wrapIndex(-1, 3)).toBe(2);
    expect(wrapIndex(1, 3)).toBe(1);
  });
});
