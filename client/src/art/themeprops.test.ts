import { describe, expect, it } from 'vitest';
import { renderThemeProp, THEME_PROPS, type ThemeProp } from './themeprops';

describe('objetos dos temas extras', () => {
  it('cada objeto é um sprite 40×64 visível, ancorado no pé', () => {
    expect(THEME_PROPS).toEqual(['statue', 'shield', 'neontree', 'hologram', 'arcade', 'heart8', 'parasol', 'beachball', 'bonfire', 'corn']);
    for (const kind of THEME_PROPS) {
      const sprite = renderThemeProp(kind);
      expect(sprite, kind).not.toBeNull();
      const { buf, ax, ay } = sprite!;
      expect([buf.w, buf.h], kind).toEqual([40, 64]);
      expect(buf.countOpaque(), kind).toBeGreaterThanOrEqual(100);
      expect([ax, ay], kind).toEqual([20, 60]);
    }
  });
  it('objeto desconhecido não desenha nada', () => {
    expect(renderThemeProp('unicorn' as ThemeProp)).toBeNull();
  });
  it('holograma tem projeção translúcida, coração centrado no pedestal e fogueira alta', () => {
    const holo = renderThemeProp('hologram')!.buf;
    let translucent = 0;
    for (let i = 3; i < holo.data.length; i += 4) if (holo.data[i] > 0 && holo.data[i] < 255) translucent++;
    expect(translucent).toBeGreaterThanOrEqual(60);
    const heart = renderThemeProp('heart8')!.buf.bounds()!;
    expect(heart.x + heart.w / 2).toBeCloseTo(20, 0);
    expect(renderThemeProp('bonfire')!.buf.bounds()!.h).toBeGreaterThanOrEqual(30);
  });
});
