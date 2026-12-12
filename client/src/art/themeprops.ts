// Objetos procedurais dos temas extras do escritório. Mesma escala e folha dos enfeites sazonais.
import { PixelBuf } from './core/pixbuf';
import type { BufSprite } from './core/sprite';

export const THEME_PROPS = ['statue', 'shield', 'neontree', 'hologram', 'arcade', 'heart8', 'parasol', 'beachball', 'bonfire', 'corn'] as const;
export type ThemeProp = (typeof THEME_PROPS)[number];

type Painter = (b: PixelBuf) => void;

const statue: Painter = (b) => {
  b.shadow(20, 59, 13, 3, '#252c39', 0.22);
  b.rect(9, 50, 22, 10, '#8d93a3');
  b.rect(9, 50, 22, 2, '#b7bcc8');
  b.rect(11, 54, 18, 1, '#6f7586');
  b.rect(12, 20, 16, 26, '#b32a34');
  b.rect(13, 44, 14, 2, '#8e1f28');
  b.rect(15, 21, 10, 15, '#27407a');
  b.rect(16, 22, 8, 6, '#3a5aa8');
  b.rect(17, 24, 6, 4, '#f6d23c');
  b.rect(18, 25, 4, 2, '#b32a34');
  b.rect(15, 36, 10, 3, '#b32a34');
  b.rect(16, 39, 3, 6, '#27407a');
  b.rect(21, 39, 3, 6, '#27407a');
  b.rect(15, 45, 4, 5, '#b32a34');
  b.rect(21, 45, 4, 5, '#b32a34');
  b.rect(25, 10, 3, 12, '#27407a');
  b.rect(25, 7, 3, 3, '#f0c8a0');
  b.rect(12, 22, 3, 10, '#27407a');
  b.rect(12, 32, 3, 3, '#f0c8a0');
  b.rect(16, 12, 8, 9, '#f0c8a0');
  b.rect(16, 11, 8, 3, '#2a2230');
  b.set(15, 13, '#2a2230');
  b.set(18, 16, '#2a2230');
  b.set(21, 16, '#2a2230');
  b.hline(18, 21, 19, '#b5806a');
};

const shield: Painter = (b) => {
  b.shadow(20, 59, 10, 2, '#252c39', 0.22);
  b.rect(18, 55, 4, 5, '#5a5f6e');
  b.ellipse(20, 46, 11, 11, '#b32a34');
  b.ellipse(20, 46, 8, 8, '#f2f2f2');
  b.ellipse(20, 46, 5, 5, '#b32a34');
  b.ellipse(20, 46, 3, 3, '#27407a');
  b.set(20, 44, '#ffffff');
  b.hline(19, 21, 45, '#ffffff');
  b.hline(18, 22, 46, '#ffffff');
  b.set(19, 47, '#ffffff');
  b.set(21, 47, '#ffffff');
  b.set(14, 40, '#ff7b84');
  b.set(15, 39, '#ff7b84');
};

const neontree: Painter = (b) => {
  b.shadow(20, 59, 10, 2, '#120b26', 0.3);
  b.rect(13, 52, 14, 8, '#2f2160');
  b.rect(13, 52, 14, 1, '#ff4fd8');
  b.rect(13, 59, 14, 1, '#ff4fd8');
  b.rect(18, 18, 5, 34, '#17c6d9');
  b.rect(19, 18, 2, 34, '#8ff4ff');
  b.rect(9, 28, 3, 12, '#17c6d9');
  b.rect(9, 38, 9, 3, '#17c6d9');
  b.rect(10, 28, 1, 10, '#8ff4ff');
  b.rect(29, 22, 3, 13, '#17c6d9');
  b.rect(23, 33, 9, 3, '#17c6d9');
  b.rect(30, 22, 1, 11, '#8ff4ff');
  for (const [x, y] of [[17, 24], [23, 30], [17, 40], [23, 46], [8, 32], [32, 26]]) b.set(x, y, '#ff4fd8');
};

const hologram: Painter = (b) => {
  b.shadow(20, 59, 10, 2, '#120b26', 0.3);
  b.ellipse(20, 56, 8, 3, '#2b2445');
  b.rect(13, 54, 14, 3, '#3b3552');
  b.rect(13, 54, 14, 1, '#6d6390');
  b.rect(15, 55, 10, 1, '#17c6d9');
  b.rect(18, 52, 4, 2, '#8ff4ff');
  b.rect(16, 26, 8, 2, '#ff4fd8');
  b.rect(15, 28, 10, 2, '#ff4fd8');
  b.rect(16, 30, 8, 1, '#ffa6ee');
};

const hologramGlow: Painter = (b) => {
  for (let y = 18; y < 52; y++) {
    const half = Math.round(3 + (52 - y) * 0.28);
    const scan = y % 3 === 0 ? 0.5 : 0.22;
    for (let x = 20 - half; x < 20 + half; x++) b.set(x, y, `rgba(111,230,242,${scan})`);
  }
  b.ellipse(20, 23, 6, 6, 'rgba(255,79,216,0.35)');
  b.ellipse(20, 23, 3, 3, 'rgba(255,200,245,0.6)');
};
const arcade: Painter = (b) => {
  b.shadow(20, 59, 12, 2, '#252c39', 0.25);
  b.rect(11, 14, 18, 46, '#5a2d8a');
  b.rect(11, 14, 18, 5, '#7b44b8');
  b.rect(13, 15, 14, 3, '#fbf236');
  b.rect(13, 21, 14, 13, '#1b1d2e');
  b.rect(15, 24, 2, 2, '#4cff7a');
  b.rect(22, 25, 3, 2, '#ff5a5a');
  b.rect(16, 30, 8, 1, '#8fb4ff');
  b.rect(10, 35, 20, 6, '#7b44b8');
  b.rect(14, 36, 1, 3, '#2a2230');
  b.rect(13, 35, 3, 2, '#e84a4a');
  b.rect(21, 37, 2, 2, '#fbf236');
  b.rect(25, 37, 2, 2, '#4ca8ff');
  b.rect(15, 46, 10, 8, '#3f1f63');
  b.rect(19, 48, 2, 4, '#fbf236');
};

const heart8: Painter = (b) => {
  b.shadow(20, 59, 9, 2, '#252c39', 0.22);
  b.rect(15, 54, 10, 6, '#2a2230');
  b.rect(15, 54, 10, 1, '#4a4054');
  b.rect(18, 50, 4, 4, '#4a4054');
  b.stamp(
    [
      '.XXX...XXX.',
      'XXWXX.XXXXX',
      'XWXXXXXXXXX',
      'XXXXXXXXXXX',
      'XXXXXXXXXXX',
      '.XXXXXXXXX.',
      '..XXXXXXX..',
      '...XXXXX...',
      '....XXX....',
      '.....X.....',
    ],
    15,
    41,
    { X: '#e8344a', W: '#ffc2c8' },
  );
};

const parasol: Painter = (b) => {
  b.shadow(20, 59, 13, 3, '#252c39', 0.2);
  b.ellipse(20, 58, 9, 2, '#f6e3b4');
  b.rect(19, 18, 2, 40, '#e9e1d2');
  for (let row = 0; row < 8; row++) {
    const half = 4 + row * 2;
    for (let x = 20 - half; x <= 20 + half; x++) b.set(x, 12 + row, Math.floor((x - 20 + 32) / 4) % 2 ? '#e8463c' : '#fbf7ef');
  }
  b.hline(2, 38, 20, '#b8302a');
  b.rect(19, 10, 2, 2, '#e8463c');
};

const beachball: Painter = (b) => {
  b.shadow(20, 59, 9, 2, '#252c39', 0.22);
  const gores = ['#e8463c', '#fbf7ef', '#3a86e0', '#fbf7ef', '#f2c94c', '#fbf7ef'];
  for (let y = 42; y <= 59; y++) {
    for (let x = 11; x <= 29; x++) {
      const nx = (x + 0.5 - 20) / 8.5, ny = (y + 0.5 - 50.5) / 8.5;
      if (nx * nx + ny * ny > 1) continue;
      const lon = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(Math.max(0.0001, 1 - ny * ny)))));
      b.set(x, y, gores[Math.min(5, Math.floor(((lon + Math.PI / 2) / Math.PI) * 6))]);
    }
  }
  b.ellipse(20, 42.6, 2, 1.2, '#fbf7ef');
  b.rect(15, 45, 2, 2, 'rgba(255,255,255,0.8)');
};

const bonfire: Painter = (b) => {
  b.shadow(20, 59, 16, 3, '#252c39', 0.25);
  for (const [x, y] of [[5, 56], [9, 58], [14, 59], [21, 59], [27, 58], [32, 56], [35, 54], [4, 53]]) b.ellipse(x, y, 2.5, 2, '#7d7873');
  b.line(5, 58, 35, 49, '#7a4a28', 4);
  b.line(5, 49, 35, 58, '#5e3820', 4);
  b.line(12, 59, 28, 46, '#8a5530', 3);
  b.stamp(
    [
      '........R........',
      '.......RR........',
      '.......RRR....R..',
      '......RROR...RR..',
      '..R...ROOR..RRR..',
      '..RR.RROOR..ROR..',
      '..RRRROOYOR.ROR..',
      '...ROOOYYORRROR..',
      '..RROOYYYOOROOR..',
      '.RROOYYYYYOOORR..',
      '.ROOYYYWYYYOOOR..',
      'RROOYYWWWYYYOORR.',
      'ROOYYWWWWWYYYOOR.',
      'ROOYYWWWWWWYYOORR',
      'ROYYWWWWWWWYYYOOR',
      'ROOYYWWWWWYYYYOOR',
      'RROOYYYYYYYYYOORR',
      '.RROOOYYYYYOOORR.',
      '..RRROOOOOOORRR..',
    ],
    12,
    32,
    { R: '#d8432a', O: '#f28a2e', Y: '#f9d04a', W: '#fff2b0' },
  );
  for (const [x, y] of [[13, 27], [26, 24], [19, 22], [29, 30]]) b.set(x, y, '#ffd36a');
};

const bonfireGlow: Painter = (b) => {
  b.ellipse(20, 44, 17, 15, 'rgba(255,170,60,0.16)');
  b.ellipse(20, 46, 11, 10, 'rgba(255,210,110,0.18)');
};
const corn: Painter = (b) => {
  b.shadow(20, 59, 8, 2, '#252c39', 0.22);
  b.rect(15, 38, 10, 20, '#f2c94c');
  b.rect(16, 36, 8, 2, '#f2c94c');
  for (let y = 38; y < 58; y += 2) for (let x = 16; x < 25; x += 2) b.set(x, y, '#d9a72e');
  b.rect(17, 39, 1, 14, '#ffe68a');
  b.line(14, 59, 11, 40, '#4caf50', 3);
  b.line(26, 59, 29, 40, '#3c8f40', 3);
  b.rect(13, 54, 14, 5, '#4caf50');
  b.rect(19, 32, 2, 4, '#c79a5a');
};

const PAINTERS: Record<ThemeProp, Painter> = { statue, shield, neontree, hologram, arcade, heart8, parasol, beachball, bonfire, corn };
const GLOWS: Partial<Record<ThemeProp, Painter>> = { hologram: hologramGlow, bonfire: bonfireGlow };

export function renderThemeProp(kind: ThemeProp): BufSprite | null {
  const paint = Object.hasOwn(PAINTERS, kind) ? PAINTERS[kind] : undefined;
  if (!paint) return null;
  const b = new PixelBuf(40, 64);
  paint(b);
  b.outline();
  GLOWS[kind]?.(b);
  return { buf: b, ax: 20, ay: 60 };
}
