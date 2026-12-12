import type { CharacterFrameRequest, FurnitureKind, Sprite, WallStyle } from '../../art/api';
import { mix } from '../../art/core/color';
import type { BufSprite } from '../../art/core/sprite';
import { hash32 } from '../../../../shared/hash';
import { renderSeasonalProp, type SeasonalProp } from '../../art/seasonal';
import { renderThemeProp, type ThemeProp } from '../../art/themeprops';
import type { ExtraTheme, SeasonalTheme } from '../api';
import type { AreaLayout, WallSegment } from '../layout/types';

interface ExtraStyle {
  rug: string;
  accent: string;
  wall: string;
  wallMix: number;
  trim: string;
  tall: ThemeProp;
  small: ThemeProp;
}

const EXTRA: Record<ExtraTheme, ExtraStyle> = {
  heroes: { rug: '#27407a', accent: '#f6d23c', wall: '#c9d6f2', wallMix: 0.28, trim: '#b32a34', tall: 'statue', small: 'shield' },
  cyber: { rug: '#2f2160', accent: '#ff4fd8', wall: '#1f1846', wallMix: 0.78, trim: '#17c6d9', tall: 'neontree', small: 'hologram' },
  retro: { rug: '#2e4aa8', accent: '#fbf236', wall: '#8fb4ff', wallMix: 0.4, trim: '#5a2d8a', tall: 'arcade', small: 'heart8' },
  beach: { rug: '#2fa3b8', accent: '#f6e3b4', wall: '#f6e3b4', wallMix: 0.5, trim: '#2fa3b8', tall: 'parasol', small: 'beachball' },
  junina: { rug: '#b8412d', accent: '#f2c94c', wall: '#ffe2a0', wallMix: 0.4, trim: '#8a4a24', tall: 'bonfire', small: 'corn' },
};

function extraOf(theme: SeasonalTheme): ExtraStyle | null {
  return theme === 'none' || theme === 'christmas' || theme === 'halloween' ? null : EXTRA[theme];
}

const sprites = new Map<SeasonalProp | ThemeProp, Sprite | null>();
function prop(kind: SeasonalProp): Sprite {
  return cached(kind, () => renderSeasonalProp(kind))!;
}
function themeProp(kind: ThemeProp): Sprite | null {
  return cached(kind, () => renderThemeProp(kind));
}
function cached(kind: SeasonalProp | ThemeProp, render: () => BufSprite | null): Sprite | null {
  if (sprites.has(kind)) return sprites.get(kind) ?? null;
  const rendered = render();
  let sprite: Sprite | null = null;
  if (rendered) {
    const { buf, ax, ay } = rendered;
    const canvas = document.createElement('canvas');
    canvas.width = buf.w;
    canvas.height = buf.h;
    canvas.getContext('2d')!.putImageData(new ImageData(buf.data, buf.w, buf.h), 0, 0);
    sprite = { canvas, ax, ay };
  }
  sprites.set(kind, sprite);
  return sprite;
}

export function seasonalCostume(theme: SeasonalTheme, seed: number): CharacterFrameRequest['costume'] {
  if (theme === 'christmas') return 'santa';
  if (theme === 'halloween') return (['witch', 'pumpkin', 'vampire'] as const)[(seed >>> 0) % 3];
  return undefined;
}

/** Reutiliza footprints de plantas: nenhuma nova colisão ou mudança de caminhos. */
export function seasonalFurniture(theme: SeasonalTheme, kind: FurnitureKind, area: AreaLayout, seed: number): Sprite | null {
  if (theme === 'none' || area.kind === 'restroom') return null;
  const extra = extraOf(theme);
  if (kind === 'plant_tall') {
    const first = area.furniture.find((f) => f.kind === 'plant_tall');
    if (!first || hash32(first.id) !== seed) return null;
    if (extra) return themeProp(extra.tall);
    return prop(theme === 'christmas' ? 'tree' : seed % 3 === 0 ? 'ghost' : 'pumpkin');
  }
  if (kind === 'plant_small') return extra ? themeProp(extra.small) : prop(theme === 'christmas' ? 'gift' : 'pumpkin');
  return null;
}

export function seasonalRugColor(theme: SeasonalTheme, original: string): string {
  const extra = extraOf(theme);
  if (extra) return extra.rug;
  return theme === 'christmas' ? '#a93649' : theme === 'halloween' ? '#60416f' : original;
}

export function seasonalWallStyle(theme: SeasonalTheme, original: WallStyle): WallStyle {
  if (theme === 'none' || original.pattern === 'glass') return original;
  const extra = extraOf(theme);
  if (extra) return { ...original, base: mix(original.base, extra.wall, extra.wallMix), trim: extra.trim };
  return { ...original, base: mix(original.base, theme === 'christmas' ? '#ffe3b4' : '#bc97d1', 0.18), trim: theme === 'christmas' ? '#4e7756' : '#725486' };
}

/** Motivos de tapete (cacheados junto com o piso). */
export function decorateSeasonalRug(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, rug: { x: number; y: number; w: number; h: number }): void {
  if (theme === 'none') return;
  const x = Math.round(rug.x), y = Math.round(rug.y), w = Math.floor(rug.w), h = Math.floor(rug.h);
  const extra = extraOf(theme);
  if (extra) {
    decorateExtraRug(ctx, extra, x, y, w, h);
    return;
  }
  if (w < 25 || h < 16) return;
  ctx.save();
  ctx.fillStyle = theme === 'christmas' ? '#ddb66e' : '#e5a457';
  ctx.fillRect(x + 4, y + 4, w - 8, 1);
  ctx.fillRect(x + 4, y + h - 5, w - 8, 1);
  for (let cx = x + 14; cx < x + w - 10; cx += 28) {
    const cy = Math.round(y + h / 2);
    if (theme === 'christmas') {
      ctx.fillRect(cx - 4, cy, 9, 1);
      ctx.fillRect(cx, cy - 4, 1, 9);
      for (const d of [-2, 2]) {
        ctx.fillRect(cx + d, cy + d, 1, 1);
        ctx.fillRect(cx + d, cy - d, 1, 1);
      }
    } else {
      ctx.fillRect(cx - 3, cy - 2, 7, 5);
      ctx.fillRect(cx, cy - 4, 1, 2);
      ctx.fillStyle = '#60416f';
      ctx.fillRect(cx - 2, cy - 1, 1, 1);
      ctx.fillRect(cx + 2, cy - 1, 1, 1);
      ctx.fillStyle = '#e5a457';
    }
  }
  ctx.restore();
}

/** Tom do piso inteiro da área (cacheado com o piso, antes dos tapetes). */
export function decorateSeasonalFloor(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, area: { x: number; y: number; w: number; h: number }): void {
  if (theme !== 'cyber' && theme !== 'retro') return;
  ctx.save();
  if (theme === 'cyber') {
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = '#3c3478';
    ctx.fillRect(area.x, area.y, area.w, area.h);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(23,198,217,0.16)';
    for (let x = area.x; x < area.x + area.w; x += 16) ctx.fillRect(x, area.y, 1, area.h);
    for (let y = area.y; y < area.y + area.h; y += 16) ctx.fillRect(area.x, y, area.w, 1);
  } else {
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#6f7fe0';
    for (let y = area.y; y < area.y + area.h; y += 16) {
      for (let x = area.x + (((y - area.y) / 16) % 2) * 16; x < area.x + area.w; x += 32) ctx.fillRect(x, y, 16, 16);
    }
  }
  ctx.restore();
}

function decorateExtraRug(ctx: CanvasRenderingContext2D, extra: ExtraStyle, x: number, y: number, w: number, h: number): void {
  if (w < 8 || h < 6) return;
  const inset = w >= 25 && h >= 16 ? 4 : 2;
  ctx.save();
  ctx.fillStyle = extra.accent;
  ctx.fillRect(x + inset, y + inset, w - inset * 2, 1);
  ctx.fillRect(x + inset, y + h - inset - 1, w - inset * 2, 1);
  ctx.fillRect(x + inset, y + inset, 1, h - inset * 2);
  ctx.fillRect(x + w - inset - 1, y + inset, 1, h - inset * 2);
  ctx.restore();
}

/** Enfeites no alto da parede, longe das telas e placas. Os vãos ficam livres. */
export function decorateSeasonalWall(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, wall: WallSegment): void {
  if (theme === 'none' || wall.kind !== 'face') return;
  if (theme !== 'christmas' && theme !== 'halloween') {
    decorateExtraWall(ctx, theme, wall);
    return;
  }
  ctx.save();
  const x0 = Math.round(wall.x + 3), end = Math.floor(wall.x + wall.w - 3), y = Math.round(wall.y + 5);
  for (let x = x0; x < end; x++) {
    if (wall.doorways?.some((d) => x >= d.x - 1 && x < d.x + d.w + 1)) continue;
    const sag = Math.round(Math.sin(((x - x0) % 48) / 48 * Math.PI) * 3);
    ctx.fillStyle = theme === 'christmas' ? '#347653' : '#584068';
    ctx.fillRect(x, y + sag, 1, theme === 'christmas' ? 3 : 1);
    if ((x - x0) % 12 === 6) {
      ctx.fillStyle = theme === 'christmas' ? '#f5d491' : '#eea24d';
      ctx.fillRect(x, y + sag + 3, 2, 3);
      ctx.fillStyle = theme === 'christmas' ? '#fff0be' : '#ffd78a';
      ctx.fillRect(x, y + sag + 3, 1, 1);
    }
  }
  if (theme === 'halloween') {
    // Teias pequenas nos cantos; não cobrem os equipamentos.
    ctx.strokeStyle = '#d6bfdd';
    ctx.lineWidth = 1;
    for (const side of [1, -1]) {
      const x = side === 1 ? x0 : end;
      ctx.beginPath();
      for (const [dx, dy] of [[15, 0], [13, 7], [7, 13], [0, 15]]) {
        ctx.moveTo(x, y + 2);
        ctx.lineTo(x + side * dx, y + 2 + dy);
      }
      for (const r of [5, 10, 15]) {
        ctx.moveTo(x + side * r, y + 2);
        ctx.lineTo(x + side * Math.round(r * 0.7), y + 2 + Math.round(r * 0.7));
        ctx.lineTo(x, y + 2 + r);
      }
      ctx.stroke();
    }
    if (wall.w > 90) {
      const bat = prop('bat');
      ctx.drawImage(bat.canvas, Math.round(wall.x + wall.w / 2 - bat.ax), y + 18 - bat.ay);
    }
  }
  ctx.restore();
}

const RETRO_ICONS: readonly (readonly string[])[] = [
  ['...Y...', '..YYY..', 'YYYYYYY', '.YYYYY.', '..YYY..', '.YY.YY.', 'Y.....Y'],
  ['.RR.RR.', 'RRRRRRR', 'RWRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'],
  ['.G...G.', '..GGG..', '.GGGGG.', 'GG.G.GG', 'GGGGGGG', 'G.G.G.G', '.G...G.'],
  ['..PPP..', '.PPPPP.', 'PWPPWPP', 'PKPPKPP', 'PPPPPPP', 'PPPPPPP', 'P.P.P.P'],
  ['.....S.', '....SS.', '...SS..', '.BSS...', '..BB...', '.B.B...', 'B......'],
];
const RETRO_COLORS: Record<string, string> = { Y: '#fbf236', R: '#e8344a', G: '#4cff7a', P: '#ff7ad9', W: '#ffffff', K: '#2a2a6a', S: '#d9e4ff', B: '#c27a2c' };
const JUNINA_FLAGS = ['#e04a4a', '#f2c94c', '#4caf50', '#3a86e0', '#ff8a3d'];

function stampIcon(ctx: CanvasRenderingContext2D, rows: readonly string[], x: number, y: number): void {
  rows.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) {
      const color = RETRO_COLORS[row[dx]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + dx, y + dy, 1, 1);
    }
  });
}

export function decorateExtraWall(ctx: CanvasRenderingContext2D, theme: ExtraTheme, wall: WallSegment): void {
  if (wall.kind !== 'face') return;
  const x0 = Math.round(wall.x + 3), end = Math.floor(wall.x + wall.w - 3), y = Math.round(wall.y + 5);
  const free = (x: number, pad = 1) => !wall.doorways?.some((d) => x >= d.x - pad && x < d.x + d.w + pad);
  ctx.save();
  if (theme === 'heroes') {
    for (let x = x0; x < end; x++) {
      if (!free(x)) continue;
      ctx.fillStyle = '#5a4a3a';
      ctx.fillRect(x, y, 1, 1);
      const step = (x - x0) % 20;
      if ((step === 1 || step === 7) && x + 5 < end && free(x + 5)) {
        ctx.fillStyle = step === 1 ? '#27407a' : '#b32a34';
        for (let r = 0; r < 6; r++) ctx.fillRect(x + Math.floor(r / 2), y + 1 + r, 6 - Math.floor(r / 2) * 2, 1);
      }
      if (step === 15 && x + 2 < end && free(x + 2)) {
        ctx.fillStyle = '#f6d23c';
        ctx.fillRect(x - 1, y + 2, 5, 3);
        ctx.fillRect(x, y + 1, 3, 5);
        ctx.fillStyle = '#b32a34';
        ctx.fillRect(x + 1, y + 3, 1, 1);
      }
    }
  } else if (theme === 'cyber') {
    ctx.shadowBlur = 4;
    for (const [dy, color] of [[1, '#ff4fd8'], [5, '#17c6d9']] as const) {
      ctx.shadowColor = color;
      ctx.fillStyle = color;
      for (let x = x0; x < end; x++) if (free(x)) ctx.fillRect(x, y + dy, 1, 1);
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(23,198,217,0.55)';
    for (let x = x0 + 8; x < end; x += 16) if (free(x, 3)) ctx.fillRect(x, y + 7, 1, 8);
  } else if (theme === 'retro') {
    let i = 0;
    for (let x = x0 + 2; x + 7 < end; x += 12) {
      if (free(x, 2) && free(x + 7, 2)) stampIcon(ctx, RETRO_ICONS[i % RETRO_ICONS.length], x, y - 1);
      i++;
    }
  } else if (theme === 'beach') {
    for (let x = x0; x < end; x++) {
      if (!free(x)) continue;
      const wave = Math.round(Math.sin((x - x0) / 4) * 1.5);
      ctx.fillStyle = '#2fa3b8';
      ctx.fillRect(x, y + 2 + wave, 1, 2);
      ctx.fillStyle = '#9fe3ee';
      ctx.fillRect(x, y + 4 + wave, 1, 1);
    }
    for (let x = x0 + 30; x < end - 4; x += 60) {
      if (!free(x, 6)) continue;
      ctx.fillStyle = '#f6b93c';
      ctx.fillRect(x - 4, y + 9, 9, 1);
      ctx.fillRect(x, y + 5, 1, 9);
      ctx.fillStyle = '#f6d23c';
      ctx.fillRect(x - 2, y + 7, 5, 5);
      ctx.fillRect(x - 1, y + 6, 3, 7);
      ctx.fillRect(x - 3, y + 8, 7, 3);
    }
  } else {
    let flag = 0;
    const sagAt = (x: number) => Math.round(Math.sin(((x - x0) % 60) / 60 * Math.PI) * 5);
    for (let x = x0; x < end; x++) {
      if (!free(x)) continue;
      ctx.fillStyle = '#7a5a36';
      ctx.fillRect(x, y - 1 + sagAt(x), 1, 1);
    }
    for (let x = x0 + 2; x + 6 < end; x += 9) {
      if (!free(x) || !free(x + 6)) continue;
      const top = y + sagAt(x + 3);
      ctx.fillStyle = JUNINA_FLAGS[flag++ % JUNINA_FLAGS.length];
      ctx.fillRect(x, top, 7, 6);
      ctx.fillRect(x, top + 6, 2, 2);
      ctx.fillRect(x + 5, top + 6, 2, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(x, top, 7, 1);
    }
  }
  ctx.restore();
}

/** Guirlandas nas molduras dos elevadores (sem cobrir a porta animada). */
export function decorateElevator(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, x: number, y: number): void {
  if (theme === 'none') return;
  const extra = extraOf(theme);
  if (extra) {
    const cx = Math.round(x), cy = Math.round(y - 30);
    ctx.fillStyle = extra.trim;
    ctx.fillRect(cx - 5, cy - 4, 10, 8);
    ctx.fillRect(cx - 4, cy - 5, 8, 10);
    ctx.fillStyle = extra.accent;
    ctx.fillRect(cx - 3, cy - 3, 6, 6);
    ctx.fillStyle = extra.rug;
    ctx.fillRect(cx - 1, cy - 1, 2, 2);
    return;
  }
  const sprite = prop(theme === 'christmas' ? 'wreath' : 'bat');
  ctx.drawImage(sprite.canvas, Math.round(x - sprite.ax), Math.round(y - 19 - sprite.ay));
}

const glows = new Map<SeasonalTheme, HTMLCanvasElement>();
function glowSprite(theme: SeasonalTheme): HTMLCanvasElement {
  let canvas = glows.get(theme);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = canvas.height = 34;
    const ctx = canvas.getContext('2d')!;
    const glow = ctx.createRadialGradient(17, 17, 1, 17, 17, 17);
    glow.addColorStop(0, extraOf(theme)?.accent ?? (theme === 'christmas' ? '#ffd58b' : '#d8a5ed'));
    glow.addColorStop(1, 'rgba(255,220,180,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 34, 34);
    glows.set(theme, canvas);
  }
  return canvas;
}

function freeSpans(wall: Extract<WallSegment, { kind: 'face' }>, pad: number): [number, number][] {
  const spans: [number, number][] = [];
  let start = wall.x + 3;
  for (const d of [...(wall.doorways ?? [])].sort((a, b) => a.x - b.x)) {
    if (d.x - pad > start) spans.push([start, d.x - pad]);
    start = Math.max(start, d.x + d.w + pad);
  }
  if (wall.x + wall.w - 3 > start) spans.push([start, wall.x + wall.w - 3]);
  return spans;
}

function drawNeonGlow(ctx: CanvasRenderingContext2D, layout: AreaLayout, light: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.min(1, light) * 0.55;
  for (const wall of layout.walls) {
    if (wall.kind !== 'face') continue;
    const y = Math.round(wall.y + 5);
    const band = ctx.createLinearGradient(0, y - 3, 0, y + 10);
    band.addColorStop(0, 'rgba(255,79,216,0)');
    band.addColorStop(0.3, 'rgba(255,79,216,0.5)');
    band.addColorStop(0.62, 'rgba(23,198,217,0.5)');
    band.addColorStop(1, 'rgba(23,198,217,0)');
    ctx.fillStyle = band;
    for (const [a, b] of freeSpans(wall, 1)) ctx.fillRect(a, y - 3, b - a, 13);
  }
  ctx.restore();
}

/** Luz decorativa suave, limitada à face da parede. Não interfere com salas apagadas. */
export function drawSeasonalLights(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, layout: AreaLayout, light: number): void {
  if (theme === 'none' || light <= 0.01) return;
  if (theme === 'cyber') drawNeonGlow(ctx, layout, light);
  ctx.save();
  for (const wall of layout.walls) {
    if (wall.kind !== 'face') continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(wall.x, wall.y + 4, wall.w, 27);
    ctx.clip();
    for (let x = wall.x + 14; x < wall.x + wall.w - 6; x += 24) {
      if (wall.doorways?.some((d) => x >= d.x - 10 && x <= d.x + d.w + 10)) continue;
      ctx.globalAlpha = light * 0.3;
      ctx.drawImage(glowSprite(theme), Math.round(x - 17), wall.y - 8);
      ctx.globalAlpha = light * 0.85;
      ctx.fillStyle = extraOf(theme)?.accent ?? (theme === 'christmas' ? '#ffe4a9' : '#ffd181');
      ctx.fillRect(Math.round(x), wall.y + 9, 2, 2);
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawSeasonalWindow(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, glass: { x: number; y: number; w: number; h: number }, now: number, seed: number): void {
  if (theme !== 'christmas') return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(glass.x, glass.y, glass.w, glass.h);
  ctx.clip();
  ctx.fillStyle = '#edf3f3';
  ctx.globalAlpha *= 0.7;
  ctx.fillRect(glass.x, glass.y + glass.h - 2, glass.w, 2);
  for (let i = 0; i < 12; i++) {
    const x = ((seed >>> 0) + i * 17) % Math.max(1, Math.floor(glass.w));
    const y = (Math.floor(now / 180) + i * 11) % Math.max(1, Math.floor(glass.h));
    ctx.fillRect(Math.floor(glass.x + x), Math.floor(glass.y + y), 1, 1);
  }
  ctx.restore();
}
