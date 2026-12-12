import type { Gear, GearKind } from '../characters/types';
import { mix, ramp, shade, type Ramp } from '../core/color';
import type { HeadView } from './hair';
import { HX, HY, type Arm, type Dc } from './render';

export type GearLayer = 'back' | 'body' | 'front' | 'top';

interface GearPainter {
  layer(view: HeadView): GearLayer;
  draw(dc: Dc, g: Gear): void;
}

type Span = readonly [number, number];

const FACE_SPANS: Readonly<Record<number, Span>> = {
  4: [3, 10], 5: [2, 11], 6: [1, 12], 7: [1, 12], 8: [1, 12], 9: [1, 12], 10: [0, 13], 11: [0, 13], 12: [1, 12], 13: [2, 11], 14: [3, 10],
};
const SIDE_SPANS: Readonly<Record<number, Span>> = {
  4: [3, 10], 5: [2, 11], 6: [1, 12], 7: [1, 12], 8: [1, 12], 9: [1, 12], 10: [1, 12], 11: [0, 12], 12: [1, 11], 13: [1, 10], 14: [2, 9],
};

function spansOf(view: HeadView): Readonly<Record<number, Span>> {
  return view === 'side' ? SIDE_SPANS : FACE_SPANS;
}

function head(dc: Dc): (cx: number, cy: number, c: string) => void {
  const ox = HX + dc.r.lean;
  const oy = HY + dc.r.ub + dc.r.hd;
  return (cx, cy, c) => dc.b.set(ox + cx, oy + cy, c);
}

function body(dc: Dc): (x: number, y: number, c: string) => void {
  return (x, y, c) => dc.b.set(x + dc.r.lean, y + dc.r.ub, c);
}

function tones(g: Gear, fallback: string): Ramp {
  return ramp(g.c1 ?? fallback, 0.09);
}

const onFace = (): GearLayer => 'front';
const onTop = (): GearLayer => 'top';

const DOWN_EYES: readonly (readonly [number, number])[] = [[4, 10], [4, 11], [9, 10], [9, 11]];
const SIDE_EYES: readonly (readonly [number, number])[] = [[3, 10], [3, 11]];

function drawCape(dc: Dc, g: Gear): void {
  const { r } = dc;
  const t = tones(g, '#a8323a');
  const lining = g.c2 ?? t.dd;
  const put = body(dc);
  const bottom = 29;
  if (r.view === 'side') {
    const flare = r.lean < 0 ? 1 : 0;
    for (let y = 18; y + r.ub <= bottom; y++) {
      const wide = y + r.ub >= 24 ? 1 + flare : 0;
      for (let x = 13; x <= 16 + wide; x++) put(x, y, x === 16 + wide ? t.dk : t.base);
    }
    return;
  }
  if (r.view === 'up') {
    const top = 18 + r.hd;
    const end = bottom - 1;
    for (let y = top; y + r.ub <= end; y++) {
      const wide = y + r.ub >= 24 ? 1 : 0;
      for (let x = 6 - wide; x <= 17 + wide; x++) {
        const edge = x === 6 - wide || x === 17 + wide;
        const fold = x === 11 && y > top + 1;
        put(x, y, edge ? t.dk : fold ? t.dk : y === top ? t.lt : t.base);
      }
    }
    for (let x = 5; x <= 18; x++) put(x, end - r.ub, t.dd);
    return;
  }
  for (let y = 18; y + r.ub <= bottom; y++) {
    const wide = y + r.ub >= 24 ? 1 : 0;
    for (let x = 5 - wide; x <= 18 + wide; x++) {
      const edge = x === 5 - wide || x === 18 + wide;
      put(x, y, edge ? t.dk : x >= 7 && x <= 16 ? lining : t.base);
    }
  }
  for (let x = 4; x <= 19; x++) put(x, bottom + 1 - r.ub, t.dd);
}

function drawCowl(dc: Dc, g: Gear): void {
  const { r } = dc;
  const t = tones(g, '#3a3f55');
  const put = head(dc);
  const spans = spansOf(r.view);
  const ears = g.variant === 'ears';
  if (r.view === 'up') {
    for (let cy = 4; cy <= 14; cy++) {
      const [x0, x1] = spans[cy];
      for (let cx = x0; cx <= x1; cx++) put(cx, cy, cx >= x1 - 1 ? t.dk : cy <= 5 ? t.lt : t.base);
    }
    if (ears) for (const cx of [3, 10]) for (const cy of [2, 3]) put(cx, cy, t.base);
    return;
  }
  const eyes = r.view === 'side' ? SIDE_EYES : DOWN_EYES;
  const isEye = (cx: number, cy: number) => eyes.some(([ex, ey]) => ex === cx && ey === cy);
  for (let cy = 4; cy <= 11; cy++) {
    const [x0, x1] = spans[cy];
    for (let cx = x0; cx <= x1; cx++) {
      if (isEye(cx, cy)) continue;
      put(cx, cy, cx >= x1 - 1 ? t.dk : cy <= 5 ? t.lt : t.base);
    }
  }
  for (let cy = 12; cy <= 14; cy++) {
    const [x0, x1] = spans[cy];
    if (r.view === 'side') {
      for (let cx = 6; cx <= x1; cx++) put(cx, cy, cx === x1 ? t.dk : t.base);
    } else {
      put(x0, cy, t.base);
      put(x1, cy, t.dk);
    }
  }
  if (ears) {
    const tips: readonly (readonly [number, number])[] = r.view === 'side' ? [[6, 2], [6, 3], [7, 3]] : [[3, 2], [3, 3], [4, 3], [10, 2], [10, 3], [9, 3]];
    for (const [cx, cy] of tips) put(cx, cy, t.base);
  }
}

function drawEyemask(dc: Dc, g: Gear): void {
  const { r } = dc;
  if (r.view === 'up') return;
  const t = tones(g, '#202028');
  const put = head(dc);
  if (r.view === 'side') {
    for (const cy of [10, 11]) for (let cx = 1; cx <= 5; cx++) if (cx !== 3) put(cx, cy, cx === 5 ? t.dk : t.base);
    return;
  }
  for (const cy of [10, 11]) {
    for (let cx = 2; cx <= 11; cx++) {
      if (cx === 4 || cx === 9) continue;
      put(cx, cy, cx >= 10 ? t.dk : t.base);
    }
  }
}

function drawVisor(dc: Dc, g: Gear): void {
  const { r } = dc;
  const frame = g.c1 ?? '#30303a';
  const glass = ramp(g.c2 ?? '#7fe0ff', 0.1);
  const put = head(dc);
  if (r.view === 'up') return;
  if (r.view === 'side') {
    for (let cx = 0; cx <= 4; cx++) {
      put(cx, 10, cx === 1 ? glass.hi : glass.base);
      put(cx, 11, glass.dk);
    }
    for (let cx = 5; cx <= 9; cx++) put(cx, 10, frame);
    return;
  }
  for (let cx = 1; cx <= 12; cx++) {
    put(cx, 10, cx === 3 ? glass.hi : cx > 9 ? glass.dk : glass.base);
    put(cx, 11, cx > 9 ? glass.dd : glass.dk);
  }
  for (const cy of [10, 11]) {
    put(0, cy, frame);
    put(13, cy, frame);
  }
}

function drawEyeglow(dc: Dc, g: Gear): void {
  const { r } = dc;
  if (r.view === 'up') return;
  const glow = ramp(g.c1 ?? '#ff4040', 0.12);
  const socket = g.c2 ?? mix(glow.dd, '#000000', 0.5);
  const put = head(dc);
  const centers = r.view === 'side' ? [3] : [4, 9];
  for (const cx of centers) {
    for (let dx = -1; dx <= 1; dx++) {
      put(cx + dx, 10, dx === 0 ? glow.hi : glow.base);
      put(cx + dx, 11, dx === 0 ? glow.lt : socket);
    }
  }
}

function drawGem(dc: Dc, g: Gear): void {
  const { r } = dc;
  if (r.view === 'up') return;
  const t = ramp(g.c1 ?? '#ffd23f', 0.12);
  const put = head(dc);
  const cx = r.view === 'side' ? 1 : 6;
  if (r.view === 'side') {
    put(cx, 6, t.hi);
    put(cx, 7, t.dk);
    return;
  }
  put(cx, 6, t.hi);
  put(cx + 1, 6, t.base);
  put(cx, 7, t.base);
  put(cx + 1, 7, t.dk);
}

export const EMBLEM_VARIANTS = ['diamond', 'bat', 'star', 'circle', 'bolt', 'spider', 'skull'] as const;
export type EmblemVariant = (typeof EMBLEM_VARIANTS)[number];

const EMBLEMS: Readonly<Record<EmblemVariant, readonly string[]>> = {
  diamond: ['..oo..', '.oooo.', '.oooo.', '..oo..'],
  bat: ['o....o', 'oo..oo', 'oooooo', '.o..o.'],
  star: ['..oo..', 'oooooo', '.oooo.', '.o..o.'],
  circle: ['.oooo.', 'oooooo', 'oooooo', '.oooo.'],
  bolt: ['...oo.', '..oo..', '.oooo.', '..oo..'],
  spider: ['o.oo.o', '.oooo.', 'o.oo.o', '.o..o.'],
  skull: ['.oooo.', 'o.oo.o', '.oooo.', '.o..o.'],
};

function isEmblemVariant(v: string | undefined): v is EmblemVariant {
  return EMBLEM_VARIANTS.some((e) => e === v);
}

function drawEmblem(dc: Dc, g: Gear): void {
  const { r } = dc;
  if (r.view === 'up') return;
  const ink = g.c1 ?? '#f1c40f';
  const plate = g.c2;
  const put = body(dc);
  if (r.view === 'side') {
    put(9, 20, ink);
    put(9, 21, plate ?? shade(ink, -0.18));
    return;
  }
  const rows = EMBLEMS[isEmblemVariant(g.variant) ? g.variant : 'circle'];
  rows.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) {
      const c = row[dx] === 'o' ? ink : plate;
      if (c) put(9 + dx, 19 + dy, c);
    }
  });
}

function drawBelt(dc: Dc, g: Gear): void {
  const { r } = dc;
  const t = tones(g, '#c8a040');
  const buckle = g.c2 ?? t.hi;
  const put = body(dc);
  const y = 23;
  if (r.view === 'side') {
    for (let x = 8; x <= 14; x++) put(x, y, x === 14 ? t.dk : t.base);
    put(8, y, buckle);
    return;
  }
  if (r.view === 'up' && dc.a.gear?.some((other) => other.kind === 'cape')) return;
  for (let x = 8; x <= 15; x++) put(x, y, x === 15 ? t.dk : t.base);
  if (r.view === 'down') {
    put(11, y, buckle);
    put(12, y, buckle);
  }
}

function shoulderPad(dc: Dc, a: Arm, t: Ramp, highlight: string, far: boolean): void {
  const [sx, sy] = a.pts[0];
  const put = body(dc);
  const x0 = far ? sx - 1 : sx;
  for (let dx = 0; dx < 3; dx++) {
    put(x0 + dx, sy, dx === (far ? 0 : 2) ? t.dk : dx === 1 ? highlight : t.base);
    put(x0 + dx, sy + 1, t.dk);
  }
}

function drawShoulders(dc: Dc, g: Gear): void {
  const { r } = dc;
  const t = tones(g, '#9aa4b2');
  const highlight = g.c2 ?? t.hi;
  if (r.view === 'side') {
    shoulderPad(dc, r.armB, t, highlight, false);
    return;
  }
  shoulderPad(dc, r.armA, t, highlight, true);
  shoulderPad(dc, r.armB, t, highlight, false);
}

const PAINTERS: Partial<Record<GearKind, GearPainter>> = {
  cape: { layer: (view) => (view === 'up' ? 'body' : 'back'), draw: drawCape },
  cowl: { layer: onFace, draw: drawCowl },
  eyemask: { layer: onFace, draw: drawEyemask },
  visor: { layer: onFace, draw: drawVisor },
  eyeglow: { layer: onFace, draw: drawEyeglow },
  gem: { layer: onFace, draw: drawGem },
  emblem: { layer: onFace, draw: drawEmblem },
  belt: { layer: onFace, draw: drawBelt },
  shoulders: { layer: onTop, draw: drawShoulders },
};

export function drawGear(dc: Dc, layer: GearLayer): void {
  const gear = dc.a.gear;
  if (!gear || gear.length === 0) return;
  for (const g of gear) {
    const painter = PAINTERS[g.kind];
    if (painter && painter.layer(dc.r.view) === layer) painter.draw(dc, g);
  }
}

export function gearKey(gear: readonly Gear[] | undefined): string {
  if (!gear || gear.length === 0) return '-';
  return gear.map((g) => [g.kind, g.c1 ?? '', g.c2 ?? '', g.c3 ?? '', g.variant ?? ''].join(':')).join(',');
}
