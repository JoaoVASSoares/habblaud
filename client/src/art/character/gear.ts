import type { Gear, GearKind } from '../characters/types';
import { mix, ramp, shade, type Ramp } from '../core/color';
import type { HeadView } from './hair';
import { HX, HY, type Arm, type Dc } from './render';

export type GearLayer = 'back' | 'torso' | 'body' | 'front' | 'top';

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
const onTorso = (): GearLayer => 'torso';
const onTop = (): GearLayer => 'top';

const DOWN_EYES: readonly (readonly [number, number])[] = [[4, 10], [4, 11], [9, 10], [9, 11]];
const SIDE_EYES: readonly (readonly [number, number])[] = [[3, 10], [3, 11]];

const WING_TOPS: readonly number[] = [15, 16, 17, 17, 18];
const WING_BOTTOMS: readonly number[] = [23, 26, 25, 28, 26];

function drawWings(dc: Dc, g: Gear): void {
  const { r } = dc;
  const t = tones(g, '#2f8f4e');
  const lining = g.c2 ?? t.dd;
  const put = body(dc);
  if (r.view === 'side') {
    for (let y = 16; y <= 26; y++) for (let x = 13; x <= 17; x++) put(x, y, x === 17 || y === 26 ? t.dk : (x + y) % 3 === 0 ? t.lt : t.base);
    return;
  }
  if (r.view === 'up') {
    for (let y = 18 + r.hd; y <= 27; y++) for (let x = 6; x <= 17; x++) put(x, y, y === 27 ? lining : (x + y) % 3 === 0 ? t.dk : t.base);
  }
  WING_TOPS.forEach((top, i) => {
    const left = 1 + i;
    const right = 22 - i;
    for (let y = top; y <= WING_BOTTOMS[i]; y++) {
      const tone = y === WING_BOTTOMS[i] ? lining : i === 0 ? t.dk : (i + y) % 3 === 0 ? t.lt : r.view === 'down' && i > 2 ? lining : t.base;
      put(left, y, tone);
      put(right, y, i === 0 ? t.dk : tone);
    }
  });
}

function drawCape(dc: Dc, g: Gear): void {
  if (g.variant === 'wings') {
    drawWings(dc, g);
    return;
  }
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
  if (g.variant === 'wide') {
    const rows: readonly (readonly [number, number])[] = [[-2, 0], [-2, 1], [-1, 1]];
    for (const cx of centers) {
      const outward = r.view === 'side' ? -1 : cx < 6 ? -1 : 1;
      rows.forEach(([from, to], i) => {
        for (let dx = from; dx <= to; dx++) put(cx + dx * -outward, 9 + i, i === 0 && dx === from ? glow.lt : glow.hi);
      });
    }
    return;
  }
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

export const EMBLEM_VARIANTS = ['diamond', 'bat', 'star', 'circle', 'bolt', 'spider', 'skull', 'chevron', 'hourglass', 'question', 'letter'] as const;
export type EmblemVariant = (typeof EMBLEM_VARIANTS)[number];

const EMBLEMS: Readonly<Record<EmblemVariant, readonly string[]>> = {
  diamond: ['..oo..', '.oooo.', '.oooo.', '..oo..'],
  bat: ['o....o', 'oo..oo', 'oooooo', '.o..o.'],
  star: ['..oo..', 'oooooo', '.oooo.', '.o..o.'],
  circle: ['.oooo.', 'oooooo', 'oooooo', '.oooo.'],
  bolt: ['...oo.', '..oo..', '.oooo.', '..oo..'],
  spider: ['o.oo.o', '.oooo.', 'o.oo.o', '.o..o.'],
  skull: ['.oooo.', 'o.oo.o', '.oooo.', '.o..o.'],
  chevron: ['oo..oo', '.o..o.', '.oooo.', '..oo..'],
  hourglass: ['oooooo', '.oooo.', '..oo..', '.oooo.'],
  question: ['.ooo..', 'o...o.', '..oo..', '..o...'],
  letter: ['.ooo..', '.o..o.', '.ooo..', '.o..oo'],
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
  for (let x = 8; x <= 15; x++) put(x, y, x === 15 ? t.dk : t.base);
  if (r.view === 'down') {
    put(11, y, buckle);
    put(12, y, buckle);
  }
}

function shoulderPad(dc: Dc, a: Arm, t: Ramp, highlight: string, far: boolean, big: boolean): void {
  const [sx, sy] = a.pts[0];
  const put = body(dc);
  const width = big ? 4 : 3;
  const x0 = far ? sx + 1 - width : sx;
  const edge = far ? 0 : width - 1;
  for (let dx = 0; dx < width; dx++) {
    put(x0 + dx, sy, dx === edge ? t.dk : dx === 1 ? highlight : t.base);
    if (big) put(x0 + dx, sy + 1, dx === edge ? t.dk : t.base);
    put(x0 + dx, sy + (big ? 2 : 1), t.dk);
  }
}

function drawShoulders(dc: Dc, g: Gear): void {
  const { r } = dc;
  const t = tones(g, '#9aa4b2');
  const highlight = g.c2 ?? t.hi;
  const big = g.variant === 'big';
  if (r.view === 'side') {
    shoulderPad(dc, r.armB, t, highlight, false, big);
    return;
  }
  shoulderPad(dc, r.armA, t, highlight, true, big);
  shoulderPad(dc, r.armB, t, highlight, false, big);
}

type Pt = readonly [number, number];

function armPath(a: Arm): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < a.pts.length - 1; i++) {
    const [x0, y0] = a.pts[i];
    const [x1, y1] = a.pts[i + 1];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let s = i === 0 ? 0 : 1; s <= steps; s++) pts.push([Math.round(x0 + ((x1 - x0) * s) / Math.max(1, steps)), Math.round(y0 + ((y1 - y0) * s) / Math.max(1, steps))]);
  }
  if (a.pts.length === 1) pts.push([a.pts[0][0], a.pts[0][1]]);
  return pts;
}

function brush(put: (x: number, y: number, c: string) => void, [x, y]: Pt, left: string, right: string): void {
  put(x, y, left);
  put(x + 1, y, right);
  put(x, y + 1, left);
  put(x + 1, y + 1, right);
}

function visibleArms(dc: Dc, side: string | undefined): readonly { arm: Arm; far: boolean }[] {
  const { r } = dc;
  const wantA = side !== 'r';
  const wantB = side !== 'l';
  if (r.view === 'side') return wantB ? [{ arm: r.armB, far: false }] : [{ arm: r.armA, far: true }];
  const out: { arm: Arm; far: boolean }[] = [];
  if (wantA) out.push({ arm: r.armA, far: false });
  if (wantB) out.push({ arm: r.armB, far: false });
  return out;
}

const STONES: readonly (readonly [string, string, string, string])[] = [
  ['#ff3b30', '#3aa6ff', '#9b59ff', '#2ecc71'],
  ['#ffd23f', '#ff8a3d', '#3aa6ff', '#ff3b30'],
];

function drawGauntlet(dc: Dc, g: Gear): void {
  const t = tones(g, '#9aa4b2');
  const cuff = g.c2 ?? t.hi;
  const put = body(dc);
  const bracer = g.variant === 'bracer';
  const claws = g.variant === 'claws';
  const stones = g.variant === 'stones';
  for (const { arm } of visibleArms(dc, g.variant === 'l' || g.variant === 'r' ? g.variant : undefined)) {
    const path = armPath(arm);
    const n = path.length;
    if (n < 3) continue;
    if (dc.r.view === 'up' && path[n - 1][1] < 18) continue;
    if (stones) {
      brush(put, path[n - 3], t.base, t.dk);
      path.slice(n - 2).forEach(([x, y], i) => {
        const set = STONES[i];
        put(x, y, set[0]);
        put(x + 1, y, set[1]);
        put(x, y + 1, set[2]);
        put(x + 1, y + 1, set[3]);
      });
      continue;
    }
    if (claws) {
      const [hx, hy] = path[n - 1];
      brush(put, path[n - 2], t.base, t.dk);
      for (const [dx, dy] of [[0, 2], [0, 3], [1, 2], [1, 3]] as const) put(hx + dx, hy + dy, dx === 0 ? t.hi : t.lt);
      continue;
    }
    if (bracer) {
      brush(put, path[n - 3], t.base, t.dk);
      brush(put, path[n - 2], cuff, t.base);
    } else {
      brush(put, path[n - 2], cuff, t.dk);
      brush(put, path[n - 1], t.lt, t.dk);
    }
  }
}

function drawCyberarm(dc: Dc, g: Gear): void {
  const { r } = dc;
  const metal = ramp(g.c1 ?? '#9aa4b2', 0.1);
  const glow = g.c2 ?? '#3aa6ff';
  const put = body(dc);
  const side = g.variant === 'l' || g.variant === 'r' ? g.variant : undefined;
  for (const { arm, far } of visibleArms(dc, side)) {
    const path = armPath(arm);
    path.forEach((pt, i) => {
      if (r.view === 'up' && pt[1] < 18) return;
      const dim = far ? 0.12 : 0;
      const left = dim ? shade(metal.base, -dim) : metal.base;
      const right = dim ? shade(metal.dk, -dim) : metal.dk;
      brush(put, pt, i === path.length - 1 ? metal.hi : left, right);
      if (i === 1 && !far) put(pt[0], pt[1], glow);
      if (i === 3 && !far) put(pt[0] + 1, pt[1] + 1, metal.dd);
    });
  }
}

function drawCybereye(dc: Dc, g: Gear): void {
  const { r } = dc;
  const glow = ramp(g.c1 ?? '#ff3b30', 0.12);
  const metal = ramp(g.c2 ?? '#9aa4b2', 0.1);
  const put = head(dc);
  const spans = spansOf(r.view);
  if (g.variant === 'half') {
    for (let cy = 4; cy <= 14; cy++) {
      const [, x1] = spans[cy];
      for (let cx = 6; cx <= x1; cx++) put(cx, cy, cx >= x1 - 1 ? metal.dk : cy <= 5 ? metal.hi : cy >= 13 && cx === 6 ? metal.dk : metal.base);
    }
    if (r.view !== 'down') return;
    for (const cx of [8, 10]) for (const cy of [9, 10, 11]) put(cx, cy, metal.dk);
    put(9, 9, metal.dk);
    put(9, 10, glow.hi);
    put(9, 11, glow.base);
    return;
  }
  if (r.view === 'up') return;
  if (r.view === 'side') {
    for (const cy of [9, 10, 11]) put(2, cy, metal.dk);
    put(3, 10, glow.hi);
    put(3, 11, glow.base);
    return;
  }
  for (const cy of [9, 10, 11]) for (const cx of [8, 10]) put(cx, cy, metal.dk);
  put(9, 9, metal.hi);
  put(9, 10, glow.hi);
  put(9, 11, glow.base);
}

const EAR_TIPS: Readonly<Record<string, readonly Pt[]>> = {
  cat: [[3, 2], [3, 3], [4, 3], [10, 2], [10, 3], [9, 3]],
  bat: [[3, 1], [3, 2], [3, 3], [4, 3], [10, 1], [10, 2], [10, 3], [9, 3]],
  bunny: [[3, 0], [3, 1], [3, 2], [3, 3], [4, 0], [4, 1], [4, 2], [4, 3], [9, 0], [9, 1], [9, 2], [9, 3], [10, 0], [10, 1], [10, 2], [10, 3]],
};
const EAR_TIPS_SIDE: Readonly<Record<string, readonly Pt[]>> = {
  cat: [[6, 2], [6, 3], [7, 3]],
  bat: [[6, 1], [6, 2], [6, 3], [7, 3]],
  bunny: [[6, 0], [6, 1], [6, 2], [6, 3], [7, 0], [7, 1], [7, 2], [7, 3]],
};

function drawEars(dc: Dc, g: Gear): void {
  const { r } = dc;
  const t = tones(g, '#2b2d3a');
  const kind = g.variant === 'cat' || g.variant === 'bunny' ? g.variant : 'bat';
  const put = head(dc);
  const tips = (r.view === 'side' ? EAR_TIPS_SIDE : EAR_TIPS)[kind];
  for (const [cx, cy] of tips) {
    const inner = kind === 'bunny' && g.c2 !== undefined && r.view !== 'up' && (r.view === 'side' ? cx === 6 : cx === 4 || cx === 9) && cy >= 1;
    put(cx, cy, inner ? (g.c2 ?? t.base) : cy === tips[0][1] ? t.lt : t.base);
  }
}

function drawTiara(dc: Dc, g: Gear): void {
  const { r } = dc;
  const t = ramp(g.c1 ?? '#e8c04a', 0.12);
  const jewel = g.c2 ?? '#c0272d';
  const put = head(dc);
  if (r.view === 'side') {
    for (let cx = 1; cx <= 11; cx++) put(cx, 5, cx === 1 ? t.hi : t.base);
    put(1, 4, t.base);
    put(2, 4, jewel);
    return;
  }
  if (r.view === 'up') {
    for (let cx = 2; cx <= 11; cx++) put(cx, 5, cx >= 10 ? t.dk : t.base);
    return;
  }
  for (let cx = 2; cx <= 11; cx++) put(cx, 5, cx === 2 ? t.hi : cx >= 10 ? t.dk : t.base);
  put(5, 4, t.base);
  put(6, 4, t.hi);
  put(7, 4, t.hi);
  put(8, 4, t.base);
  put(6, 3, t.hi);
  put(7, 3, t.base);
  put(6, 5, jewel);
  put(7, 5, jewel);
}

function drawHeadband(dc: Dc, g: Gear): void {
  const { r } = dc;
  const t = tones(g, '#d1242a');
  const put = head(dc);
  const [x0, x1] = spansOf(r.view)[6];
  for (let cx = x0; cx <= x1; cx++) put(cx, 6, cx >= x1 - 1 ? t.dk : t.base);
  if (r.view === 'up') {
    put(x1 + 1, 7, t.base);
    put(x1 + 1, 8, t.dk);
    put(x1, 8, t.base);
  }
  if (r.view === 'side') {
    put(x1 + 1, 7, t.base);
    put(x1 + 2, 8, t.dk);
  }
}

function drawLowermask(dc: Dc, g: Gear): void {
  const { r } = dc;
  if (r.view === 'up') return;
  const t = tones(g, '#2b2d3a');
  const put = head(dc);
  const spans = spansOf(r.view);
  const slit = g.variant !== 'plain';
  for (let cy = 12; cy <= 14; cy++) {
    const [x0, x1] = spans[cy];
    for (let cx = x0; cx <= x1; cx++) put(cx, cy, cx >= x1 - 1 ? t.dk : cy === 12 ? t.lt : t.base);
  }
  if (!slit) return;
  if (r.view === 'side') {
    put(2, 13, t.dd);
    put(3, 13, t.dd);
    return;
  }
  put(5, 13, t.dd);
  put(6, 13, t.dd);
  put(7, 13, t.dd);
  put(8, 13, t.dd);
}

type HelmetPart = readonly [number, number, 'lt' | 'base' | 'dk'];

function drawHelmet(dc: Dc, g: Gear): void {
  const { r } = dc;
  const t = ramp(g.c1 ?? '#d8d8e0', 0.1);
  const accent = g.c2 ?? t.hi;
  const put = head(dc);
  const spans = spansOf(r.view);
  const variant = g.variant ?? 'dome';
  if (variant === 'wings' || variant === 'bigwings') {
    const wing = ramp(g.c1 ?? '#e8c04a', 0.12);
    const big = variant === 'bigwings';
    if (r.view === 'side') {
      for (const cy of big ? [4, 5, 6, 7, 8, 9] : [5, 6, 8, 9]) {
        put(10, cy, wing.base);
        put(11, cy, wing.dk);
        if (big) put(12, cy, wing.dk);
      }
      put(big ? 13 : 12, big ? 3 : 4, wing.hi);
      return;
    }
    for (const cy of big ? [4, 5, 6, 7, 8, 9] : [5, 6, 8, 9]) {
      put(-1, cy, wing.hi);
      put(0, cy, wing.base);
      put(13, cy, wing.base);
      put(14, cy, wing.dk);
      if (big) {
        put(-2, cy, wing.base);
        put(15, cy, wing.dk);
      }
    }
    put(big ? -3 : -2, big ? 3 : 4, wing.hi);
    put(big ? 16 : 15, big ? 3 : 4, wing.dk);
    if (big) {
      put(-3, 4, wing.hi);
      put(16, 4, wing.dk);
    }
    return;
  }
  if (variant === 'tophat') {
    const side = r.view === 'side';
    const [b0, b1] = side ? [1, 10] : [2, 11];
    const [c0, c1] = side ? [3, 8] : [4, 9];
    for (let cx = b0; cx <= b1; cx++) put(cx, 3, cx >= b1 - 1 ? t.dk : t.lt);
    for (const cy of [0, 1, 2]) {
      for (let cx = c0; cx <= c1; cx++) put(cx, cy, cy === 2 ? accent : cx >= c1 - 1 ? t.dk : cy === 0 ? t.lt : t.base);
    }
    return;
  }
  const rows: readonly number[] = [4, 5, 6];
  for (const cy of rows) {
    const [x0, x1] = spans[cy];
    for (let cx = x0; cx <= x1; cx++) put(cx, cy, cx >= x1 - 1 ? t.dk : cy === 4 ? t.lt : t.base);
  }
  const [t0, t1] = [3, 10];
  for (let cx = t0; cx <= t1; cx++) put(cx, 3, cx >= t1 - 1 ? t.dk : t.lt);
  if (r.view !== 'up') put(r.view === 'side' ? 3 : 4, 4, accent);
  const crown: readonly HelmetPart[] =
    variant === 'horns'
      ? [[1, 2, 'base'], [1, 1, 'base'], [0, 0, 'lt'], [12, 2, 'dk'], [12, 1, 'dk'], [13, 0, 'base']]
      : variant === 'crest'
        ? [[6, 2, 'lt'], [7, 2, 'base'], [6, 1, 'lt'], [7, 1, 'base'], [6, 0, 'lt']]
        : [];
  const side = r.view === 'side';
  for (const [cx, cy, tone] of crown) {
    if (side && cx > 7) continue;
    put(side ? cx - 1 : cx, cy, t[tone]);
  }
}

function drawScar(dc: Dc, g: Gear): void {
  const { r } = dc;
  if (r.view === 'up') return;
  const t = ramp(g.c1 ?? '#c0272d', 0.1);
  const put = head(dc);
  const side = r.view === 'side';
  if (g.variant === 'smile') {
    const teeth = g.c2 ?? '#f4f4f4';
    if (side) {
      for (let cx = 1; cx <= 4; cx++) put(cx, 13, cx === 1 || cx === 4 ? t.base : teeth);
      put(1, 12, t.base);
      put(4, 12, t.dk);
      return;
    }
    for (let cx = 3; cx <= 10; cx++) put(cx, 13, cx <= 4 || cx >= 9 ? t.base : teeth);
    for (const cx of [2, 3, 10, 11]) put(cx, 12, cx > 6 ? t.dk : t.base);
    for (let cx = 5; cx <= 8; cx++) put(cx, 14, t.dk);
    return;
  }
  if (g.variant === 'ridges') {
    const marks: readonly Pt[] = side ? [[2, 14], [4, 14], [1, 6], [2, 5]] : [[4, 14], [6, 14], [8, 14], [10, 14], [3, 5], [4, 6], [9, 6], [10, 5]];
    for (const [cx, cy] of marks) put(cx, cy, t.base);
    return;
  }
  const pit = g.c2 ?? t.dd;
  const spans = spansOf(r.view);
  const eyes = side ? SIDE_EYES : DOWN_EYES;
  const [from, to] = side ? [0, 5] : [7, 13];
  for (let cy = 6; cy <= 14; cy++) {
    const [x0, x1] = spans[cy];
    for (let cx = Math.max(from, x0); cx <= Math.min(to, x1); cx++) {
      if (eyes.some(([ex, ey]) => ex === cx && ey === cy)) continue;
      put(cx, cy, (cx + cy) % 4 === 0 ? pit : cx >= x1 - 1 ? t.dk : t.base);
    }
  }
  if (!side) {
    put(9, 9, pit);
    put(10, 9, pit);
  }
}

function drawMouthgrid(dc: Dc, g: Gear): void {
  const { r } = dc;
  if (r.view === 'up') return;
  const t = tones(g, '#4a505c');
  const put = head(dc);
  const side = r.view === 'side';
  const [from, to] = side ? [1, 4] : [3, 10];
  if (g.variant === 'fangs') {
    const teeth = g.c2 ?? '#f4f4f4';
    for (let cx = from - 1; cx <= to + 1; cx++) {
      put(cx, 12, cx % 2 === 0 ? teeth : t.base);
      put(cx, 13, cx % 2 === 0 ? t.base : teeth);
    }
    for (let cx = from; cx <= to; cx++) put(cx, 14, t.dk);
    return;
  }
  const bar = g.c2 ?? t.dd;
  for (let cx = from; cx <= to; cx++) {
    put(cx, 12, cx % 2 === 0 ? bar : t.lt);
    put(cx, 13, cx % 2 === 0 ? bar : t.base);
  }
}

type Tentacle = { x: number; top: number; bottom: number; amp: number; phase: number };

const TENTACLES_FRONT: readonly Tentacle[] = [
  { x: 2, top: 19, bottom: 30, amp: 1.5, phase: 0 },
  { x: 4, top: 20, bottom: 28, amp: 1, phase: 2 },
];
const TENTACLES_SIDE: readonly Tentacle[] = [
  { x: 15, top: 19, bottom: 29, amp: 1.5, phase: 0 },
  { x: 17, top: 21, bottom: 27, amp: 1, phase: 2 },
];

function drawTail(dc: Dc, g: Gear): void {
  const { r } = dc;
  const t = ramp(g.c1 ?? '#8a8f9c', 0.1);
  const tip = g.c2 ?? '#ff3b30';
  const put = body(dc);
  const handY = (a: Arm) => a.pts[a.pts.length - 1][1];
  const sway = Math.max(-1, Math.min(1, Math.round((handY(r.armB) - handY(r.armA)) / 2)));
  const stroke = (tt: Tentacle, mirror: boolean): void => {
    for (let y = tt.top; y <= tt.bottom; y++) {
      const wave = Math.round(Math.sin((y + tt.phase) / 2.2) * tt.amp) + (mirror ? -sway : sway);
      const x = Math.max(0, Math.min(22, tt.x + wave));
      const [a, b] = mirror ? [x + 1, x] : [x, x + 1];
      const end = y >= tt.bottom - 1;
      put(mirror ? 23 - a : a, y, end ? tip : y % 3 === 0 ? t.lt : t.base);
      put(mirror ? 23 - b : b, y, end ? tip : t.dk);
    }
  };
  if (r.view === 'side') {
    for (const tt of TENTACLES_SIDE) stroke(tt, false);
    return;
  }
  for (const tt of TENTACLES_FRONT) {
    stroke(tt, false);
    stroke(tt, true);
  }
  if (r.view === 'up') {
    for (let x = 5; x <= 18; x++) put(x, 19, x === 5 || x === 18 ? t.dk : t.base);
    for (const x of [8, 15]) put(x, 20, t.dk);
  }
}

function drawAntenna(dc: Dc, g: Gear): void {
  const { r } = dc;
  const t = tones(g, '#cfd6e0');
  const tip = g.c2 ?? t.hi;
  const put = head(dc);
  const stalks: readonly Pt[] = r.view === 'side' ? [[6, 3]] : [[4, 3], [9, 3]];
  for (const [cx, cy] of stalks) {
    put(cx, cy, t.base);
    put(cx, cy - 1, t.base);
    put(cx + (cx < 6 ? -1 : 1), cy - 2, tip);
  }
}

const PAINTERS: Partial<Record<GearKind, GearPainter>> = {
  cape: { layer: (view) => (view === 'up' ? 'body' : 'back'), draw: drawCape },
  cowl: { layer: onFace, draw: drawCowl },
  eyemask: { layer: onFace, draw: drawEyemask },
  visor: { layer: onFace, draw: drawVisor },
  eyeglow: { layer: onFace, draw: drawEyeglow },
  gem: { layer: onFace, draw: drawGem },
  emblem: { layer: onTorso, draw: drawEmblem },
  belt: { layer: onTorso, draw: drawBelt },
  shoulders: { layer: onTop, draw: drawShoulders },
  gauntlet: { layer: onTop, draw: drawGauntlet },
  cyberarm: { layer: onTop, draw: drawCyberarm },
  cybereye: { layer: onFace, draw: drawCybereye },
  ears: { layer: onFace, draw: drawEars },
  tiara: { layer: onFace, draw: drawTiara },
  headband: { layer: onFace, draw: drawHeadband },
  lowermask: { layer: onFace, draw: drawLowermask },
  helmet: { layer: onFace, draw: drawHelmet },
  antenna: { layer: onFace, draw: drawAntenna },
  scar: { layer: onFace, draw: drawScar },
  mouthgrid: { layer: onFace, draw: drawMouthgrid },
  tail: { layer: (view) => (view === 'up' ? 'body' : 'back'), draw: drawTail },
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
