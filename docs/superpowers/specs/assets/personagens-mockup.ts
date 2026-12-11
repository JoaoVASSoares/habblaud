import { renderCharacter } from '/home/joaovitor/Área de Trabalho/DESENVOLVIMENTO/PESSOAL/Habblaud/client/src/art/character/render';
import { writePng } from './png';
import { writeFileSync, readFileSync } from 'node:fs';

const W = 32, H = 38, OX = 4, OY = 2;
type L = Uint8Array;
const mk = (): L => new Uint8Array(W * H * 4);
const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const px = (l: L, x: number, y: number, c: string) => { const X = x + OX, Y = y + OY; if (X < 0 || Y < 0 || X >= W || Y >= H) return; const i = (Y * W + X) * 4; const [r, g, b] = hex(c); l[i] = r; l[i + 1] = g; l[i + 2] = b; l[i + 3] = 255; };
const rect = (l: L, x0: number, y0: number, x1: number, y1: number, c: string) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(l, x, y, c); };
const OL = '#1d1a26';

interface Ap { skin: string; hair: string; hairStyle: string; eyes: string; top: string; topAccent: string; topStyle: string; bottom: string; shoes: string; look: 'f' | 'm'; bottomStyle?: string; facialHair?: string; accessory?: string }
interface Def { id: string; name: string; kind: 'Herói' | 'Vilão'; ap: Ap; back?: (l: L) => void; front?: (l: L) => void; note: string }
const base = (o: Partial<Ap>): Ap => ({ skin: '#eab894', hair: '#2b2530', hairStyle: 'short', eyes: '#3b6ea5', top: '#888888', topAccent: '#cccccc', topStyle: 'tshirt', bottom: '#333333', shoes: '#222222', look: 'm', bottomStyle: 'pants', facialHair: 'none', accessory: 'none', ...o });

const cape = (l: L, c: string, d: string, x0 = 5, x1 = 18, y1 = 29) => { rect(l, x0, 18, x1, y1, c); rect(l, x0 - 1, 24, x1 + 1, y1 + 1, c); for (let x = x0 - 1; x <= x1 + 1; x++) px(l, x, y1 + 1, d); rect(l, x0, 19, x0, y1, d); rect(l, x1, 19, x1, y1, d); };

const defs: Def[] = [
  { id: 'superman', name: 'Super-Homem', kind: 'Herói', note: 'capa, emblema no peito, cueca e botas vermelhas',
    ap: base({ skin: '#f6cfb0', hair: '#16161f', hairStyle: 'side_part', top: '#1e4fb0', topAccent: '#f1c40f', bottom: '#1e4fb0', shoes: '#c0272d' }),
    back: (l) => cape(l, '#c0272d', '#8e1a20'),
    front: (l) => {
      rect(l, 10, 19, 13, 19, '#f1c40f'); rect(l, 9, 20, 14, 21, '#f1c40f'); rect(l, 10, 22, 13, 22, '#f1c40f'); rect(l, 11, 23, 12, 23, '#f1c40f');
      rect(l, 10, 20, 13, 21, '#c0272d'); px(l, 11, 22, '#c0272d'); px(l, 12, 22, '#c0272d');
      rect(l, 8, 24, 15, 24, '#f1c40f'); rect(l, 8, 25, 15, 25, '#c0272d');
      rect(l, 8, 27, 10, 28, '#c0272d'); rect(l, 13, 27, 15, 28, '#c0272d');
    } },
  { id: 'batman', name: 'Homem-Morcego', kind: 'Herói', note: 'capuz com orelhas, olhos brancos, cinto de utilidades',
    ap: base({ skin: '#2b2d3a', hairStyle: 'bald', eyes: '#ffffff', top: '#3d4352', bottom: '#262a36', shoes: '#14141c', topAccent: '#f1c40f' }),
    back: (l) => cape(l, '#1b1d28', '#0f1018'),
    front: (l) => {
      px(l, 8, 5, '#2b2d3a'); px(l, 8, 4, '#2b2d3a'); px(l, 9, 5, '#2b2d3a'); px(l, 15, 5, '#2b2d3a'); px(l, 15, 4, '#2b2d3a'); px(l, 14, 5, '#2b2d3a');
      rect(l, 7, 15, 16, 15, '#eab894'); rect(l, 8, 16, 15, 17, '#eab894'); px(l, 11, 16, '#c9806a'); px(l, 12, 16, '#c9806a');
      rect(l, 8, 13, 10, 13, '#ffffff'); rect(l, 13, 13, 15, 13, '#ffffff'); rect(l, 8, 12, 10, 12, '#14141c'); rect(l, 13, 12, 15, 12, '#14141c');
      rect(l, 8, 14, 10, 14, '#2b2d3a'); rect(l, 13, 14, 15, 14, '#2b2d3a');
      rect(l, 10, 20, 13, 21, '#f1c40f'); px(l, 10, 20, '#14141c'); px(l, 13, 20, '#14141c'); px(l, 11, 21, '#14141c'); px(l, 12, 21, '#14141c');
      rect(l, 7, 24, 16, 24, '#d9a82a'); px(l, 8, 25, '#d9a82a'); px(l, 15, 25, '#d9a82a'); px(l, 11, 24, '#f1c40f'); px(l, 12, 24, '#f1c40f');
    } },
  { id: 'vision', name: 'Visão', kind: 'Herói', note: 'pele vermelha, joia amarela na testa, capa dourada',
    ap: base({ skin: '#b8312f', hairStyle: 'bald', eyes: '#ffe36b', top: '#2f8f4e', topAccent: '#e0b52a', bottom: '#27743f', shoes: '#e0b52a' }),
    back: (l) => cape(l, '#e0b52a', '#a98418'),
    front: (l) => {
      rect(l, 8, 6, 15, 7, '#2f8f4e'); rect(l, 7, 8, 16, 8, '#2f8f4e'); rect(l, 6, 9, 8, 12, '#2f8f4e'); rect(l, 15, 9, 17, 12, '#2f8f4e'); rect(l, 7, 8, 7, 8, '#2f8f4e');
      rect(l, 11, 8, 12, 9, '#ffd23f'); px(l, 11, 8, '#fff6b0'); px(l, 11, 10, OL); px(l, 12, 10, OL);
      rect(l, 8, 18, 15, 18, '#e0b52a');
    } },
  { id: 'ultron', name: 'Ultron', kind: 'Vilão', note: 'metal cinza, olhos vermelhos brilhantes, boca de grade',
    ap: base({ skin: '#9aa4b2', hairStyle: 'bald', eyes: '#ff2d2d', top: '#5b6270', topAccent: '#ff3b30', bottom: '#454b58', shoes: '#2b2f38' }),
    front: (l) => {
      rect(l, 11, 7, 12, 10, '#6c7686'); rect(l, 7, 11, 16, 11, '#6c7686'); px(l, 9, 8, '#c4ccd8'); px(l, 10, 8, '#c4ccd8');
      rect(l, 8, 13, 10, 14, '#2a1015'); rect(l, 13, 13, 15, 14, '#2a1015'); rect(l, 8, 13, 10, 13, '#ff3b30'); rect(l, 13, 13, 15, 13, '#ff3b30'); px(l, 9, 14, '#ff8a7a'); px(l, 14, 14, '#ff8a7a');
      rect(l, 9, 16, 14, 16, '#2a2f3a'); for (const x of [10, 12, 14]) px(l, x - 0, 16, '#9aa4b2'); rect(l, 9, 17, 14, 17, '#7b8594');
      rect(l, 5, 18, 7, 19, '#7b8594'); rect(l, 16, 18, 18, 19, '#7b8594'); px(l, 5, 18, '#c4ccd8'); px(l, 16, 18, '#c4ccd8');
      rect(l, 11, 20, 12, 21, '#ff3b30'); px(l, 11, 20, '#ffb3a8');
      px(l, 6, 22, '#ff3b30'); px(l, 17, 22, '#ff3b30');
    } },
  { id: 'thanos', name: 'Titã Louco', kind: 'Vilão', note: 'pele roxa, queixo marcado, manopla dourada com joias',
    ap: base({ skin: '#8a5fb0', hairStyle: 'bald', eyes: '#ffb347', top: '#b8902a', topAccent: '#2c3a7a', bottom: '#2c3a7a', shoes: '#7a5a18' }),
    front: (l) => {
      rect(l, 9, 8, 10, 8, '#6d4590'); rect(l, 13, 8, 14, 8, '#6d4590'); px(l, 8, 9, '#6d4590'); px(l, 15, 9, '#6d4590');
      px(l, 9, 16, '#6d4590'); px(l, 14, 16, '#6d4590'); px(l, 9, 17, '#6d4590'); px(l, 14, 17, '#6d4590'); px(l, 11, 17, '#6d4590'); px(l, 12, 17, '#6d4590');
      rect(l, 8, 12, 10, 12, '#6d4590'); rect(l, 13, 12, 15, 12, '#6d4590');
      rect(l, 4, 18, 6, 19, '#d9b13a'); rect(l, 17, 18, 19, 19, '#d9b13a'); px(l, 4, 17, '#d9b13a'); px(l, 19, 17, '#d9b13a');
      rect(l, 6, 21, 7, 23, '#d9b13a'); px(l, 6, 21, '#ff3b30'); px(l, 7, 21, '#3aa6ff'); px(l, 6, 22, '#9b59ff'); px(l, 7, 22, '#2ecc71'); px(l, 6, 23, '#ffd23f'); px(l, 7, 23, '#ff8a3d');
      rect(l, 8, 24, 15, 24, '#d9b13a');
    } },
  { id: 'spider', name: 'Homem-Aranha', kind: 'Herói', note: 'máscara vermelha com teias, olhos brancos, aranha no peito',
    ap: base({ skin: '#c1272d', hairStyle: 'bald', eyes: '#ffffff', top: '#c1272d', topAccent: '#1f3c88', bottom: '#1f3c88', shoes: '#c1272d' }),
    front: (l) => {
      for (const [x, y] of [[11, 7], [12, 7], [11, 8], [12, 8], [11, 9], [12, 9], [9, 8], [14, 8], [8, 9], [15, 9], [10, 10], [13, 10], [7, 11], [16, 11], [9, 12], [14, 12], [11, 11], [12, 11], [6, 14], [17, 14]]) px(l, x, y, '#7a1519');
      const lens = (x0: number, flip: boolean) => { const ys = [[12, 1, 3], [13, 0, 3], [14, 0, 3], [15, 1, 3]]; for (const [y, a, b] of ys) { for (let x = a; x <= b; x++) { const xx = flip ? x0 + 3 - x : x0 + x; px(l, xx, y, '#ffffff'); } } for (let x = 0; x <= 3; x++) { px(l, flip ? x0 + 3 - x : x0 + x, 11, OL); } };
      lens(7, false); lens(13, true);
      rect(l, 8, 18, 9, 23, '#1f3c88'); rect(l, 14, 18, 15, 23, '#1f3c88');
      rect(l, 11, 20, 12, 21, '#14141c'); px(l, 10, 19, '#14141c'); px(l, 13, 19, '#14141c'); px(l, 10, 22, '#14141c'); px(l, 13, 22, '#14141c');
    } },
  { id: 'ironman', name: 'Homem de Ferro', kind: 'Herói', note: 'capacete vermelho e dourado, reator azul no peito',
    ap: base({ skin: '#b3262d', hairStyle: 'bald', eyes: '#7fe8ff', top: '#b3262d', topAccent: '#e2b53a', bottom: '#b3262d', shoes: '#e2b53a' }),
    front: (l) => {
      rect(l, 8, 12, 15, 16, '#e2b53a'); rect(l, 9, 17, 14, 17, '#e2b53a'); rect(l, 7, 13, 7, 15, '#e2b53a'); rect(l, 16, 13, 16, 15, '#e2b53a');
      rect(l, 8, 13, 10, 13, '#9ff3ff'); rect(l, 13, 13, 15, 13, '#9ff3ff'); rect(l, 8, 14, 10, 14, '#2a8fb0'); rect(l, 13, 14, 15, 14, '#2a8fb0');
      rect(l, 10, 16, 13, 16, '#b8922a'); rect(l, 11, 15, 12, 15, '#b8922a');
      rect(l, 11, 20, 12, 21, '#bff6ff'); px(l, 10, 20, '#2a8fb0'); px(l, 13, 20, '#2a8fb0'); px(l, 10, 21, '#2a8fb0'); px(l, 13, 21, '#2a8fb0'); px(l, 11, 19, '#2a8fb0'); px(l, 12, 19, '#2a8fb0'); px(l, 11, 22, '#2a8fb0'); px(l, 12, 22, '#2a8fb0');
      rect(l, 5, 18, 7, 19, '#e2b53a'); rect(l, 16, 18, 18, 19, '#e2b53a'); rect(l, 8, 27, 10, 28, '#e2b53a'); rect(l, 13, 27, 15, 28, '#e2b53a');
    } },
  { id: 'joker', name: 'Coringa', kind: 'Vilão', note: 'cabelo verde, pele branca, sorriso largo, terno roxo',
    ap: base({ skin: '#f2f0e8', hair: '#2f9a3a', hairStyle: 'spiky', eyes: '#2b2530', top: '#6a2c8f', topAccent: '#3aa655', topStyle: 'jacket', bottom: '#4a2370', shoes: '#2b2530' }),
    front: (l) => {
      rect(l, 8, 12, 10, 12, '#1a2a5a'); rect(l, 13, 12, 15, 12, '#1a2a5a'); px(l, 8, 15, '#1a2a5a'); px(l, 15, 15, '#1a2a5a');
      rect(l, 8, 16, 15, 16, '#d1242a'); px(l, 7, 15, '#d1242a'); px(l, 16, 15, '#d1242a'); px(l, 8, 15, '#d1242a'); px(l, 15, 15, '#d1242a'); rect(l, 10, 17, 13, 17, '#d1242a'); for (const x of [10, 12, 14]) px(l, x - 1 + 1, 16, '#ffffff');
    } },
  { id: 'hulk', name: 'Hulk', kind: 'Herói', note: 'pele verde, ombros enormes, só de bermuda roxa',
    ap: base({ skin: '#5ba84a', hair: '#1a1a24', hairStyle: 'buzz', eyes: '#c8f7b0', top: '#5ba84a', topAccent: '#5ba84a', bottom: '#6a3d8f', bottomStyle: 'shorts', shoes: '#4c8a3c' }),
    front: (l) => {
      rect(l, 3, 18, 5, 23, '#5ba84a'); rect(l, 18, 18, 20, 23, '#5ba84a'); rect(l, 2, 19, 2, 23, OL); rect(l, 21, 19, 21, 23, OL); rect(l, 3, 17, 5, 17, OL); rect(l, 18, 17, 20, 17, OL); rect(l, 3, 24, 5, 24, OL); rect(l, 18, 24, 20, 24, OL);
      rect(l, 9, 20, 10, 20, '#3f7f33'); rect(l, 13, 20, 14, 20, '#3f7f33'); rect(l, 8, 22, 15, 22, '#3f7f33'); px(l, 11, 19, '#3f7f33'); px(l, 12, 19, '#3f7f33');
      px(l, 8, 11, '#2f5f26'); px(l, 9, 12, '#2f5f26'); px(l, 10, 12, '#2f5f26'); px(l, 15, 11, '#2f5f26'); px(l, 14, 12, '#2f5f26'); px(l, 13, 12, '#2f5f26');
      rect(l, 9, 16, 14, 16, '#2f5f26'); rect(l, 10, 15, 13, 15, '#4c8a3c');
    } },
  { id: 'wonder', name: 'Mulher Maravilha', kind: 'Herói', note: 'tiara dourada, bracelete, cinto e emblema dourado',
    ap: base({ look: 'f', skin: '#eab894', hair: '#16161f', hairStyle: 'long', eyes: '#3b6ea5', top: '#c0272d', topAccent: '#e8b829', bottom: '#1e3f9a', bottomStyle: 'shorts', shoes: '#c0272d' }),
    front: (l) => {
      rect(l, 9, 8, 14, 8, '#e8b829'); px(l, 11, 8, '#c0272d'); px(l, 12, 8, '#c0272d'); px(l, 11, 7, '#e8b829'); px(l, 12, 7, '#e8b829');
      rect(l, 6, 22, 7, 22, '#cfd6e0'); rect(l, 16, 22, 17, 22, '#cfd6e0');
      rect(l, 9, 19, 14, 19, '#e8b829'); px(l, 10, 20, '#e8b829'); px(l, 13, 20, '#e8b829'); px(l, 11, 21, '#e8b829'); px(l, 12, 21, '#e8b829');
      rect(l, 7, 24, 16, 24, '#e8b829'); px(l, 16, 26, '#e8b829'); px(l, 17, 27, '#e8b829'); px(l, 17, 26, '#b8922a');
    } },
  { id: 'cap', name: 'Capitão', kind: 'Herói', note: 'capuz azul com A e asinhas, estrela e listras no peito',
    ap: base({ skin: '#1f4fa8', hairStyle: 'bald', eyes: '#3b6ea5', top: '#1f4fa8', topAccent: '#ffffff', bottom: '#1f3c88', shoes: '#a3222a' }),
    front: (l) => {
      rect(l, 7, 12, 16, 15, '#eab894'); rect(l, 8, 16, 15, 17, '#eab894'); rect(l, 9, 11, 14, 11, '#eab894'); px(l, 11, 16, '#c9806a'); px(l, 12, 16, '#c9806a');
      px(l, 9, 13, '#3b6ea5'); px(l, 9, 14, '#2a4a7a'); px(l, 14, 13, '#3b6ea5'); px(l, 14, 14, '#2a4a7a'); rect(l, 8, 12, 10, 12, '#d9a082'); rect(l, 13, 12, 15, 12, '#d9a082');
      px(l, 11, 8, '#ffffff'); px(l, 12, 8, '#ffffff'); px(l, 10, 9, '#ffffff'); px(l, 13, 9, '#ffffff'); rect(l, 11, 9, 12, 9, '#ffffff'); px(l, 10, 10, '#ffffff'); px(l, 13, 10, '#ffffff');
      px(l, 4, 8, '#ffffff'); px(l, 5, 9, '#ffffff'); px(l, 19, 8, '#ffffff'); px(l, 18, 9, '#ffffff'); px(l, 4, 9, '#e0e6f0'); px(l, 19, 9, '#e0e6f0');
      px(l, 11, 19, '#ffffff'); px(l, 12, 19, '#ffffff'); rect(l, 10, 20, 13, 20, '#ffffff'); px(l, 11, 21, '#ffffff'); px(l, 12, 21, '#ffffff');
      rect(l, 8, 22, 15, 22, '#c0272d'); rect(l, 8, 23, 15, 23, '#ffffff'); rect(l, 8, 24, 15, 24, '#c0272d');
    } },
  { id: 'magneto', name: 'Mestre do Magnetismo', kind: 'Vilão', note: 'elmo vermelho com crista, capa e traje roxos',
    ap: base({ skin: '#eab894', hair: '#cfd3dc', hairStyle: 'short', eyes: '#5a7ea8', top: '#6a2c8f', topAccent: '#b3262d', bottom: '#4f2070', shoes: '#4f2070' }),
    back: (l) => cape(l, '#b3262d', '#7a1a20'),
    front: (l) => {
      rect(l, 6, 6, 17, 10, '#b3262d'); rect(l, 7, 5, 16, 5, '#b3262d'); rect(l, 11, 3, 12, 4, '#b3262d'); rect(l, 4, 11, 7, 15, '#b3262d'); rect(l, 16, 11, 19, 15, '#b3262d');
      rect(l, 8, 11, 15, 12, '#eab894'); rect(l, 8, 6, 9, 6, '#d9525a'); px(l, 8, 7, '#d9525a'); px(l, 5, 12, '#d9525a'); px(l, 17, 12, '#d9525a');
      rect(l, 8, 10, 15, 10, '#7a1a20'); px(l, 9, 13, '#5a7ea8'); px(l, 14, 13, '#5a7ea8');
    } },
];

function compose(d: Def): Uint8Array {
  const out = mk();
  const back = mk(), front = mk();
  d.back?.(back); d.front?.(front);
  const s = renderCharacter({ appearance: { ...d.ap, accessoryColor: '#888888', lanyard: null } as never, dir: 'down', pose: 'stand', frame: 0 });
  const sp = mk();
  for (let y = 0; y < 34; y++) for (let x = 0; x < 24; x++) { const si = (y * 24 + x) * 4; const di = ((y + OY) * W + x + OX) * 4; for (let k = 0; k < 4; k++) sp[di + k] = s.buf.data[si + k]; }
  for (const layer of [back, sp, front]) for (let i = 0; i < W * H; i++) if (layer[i * 4 + 3] > 0) { for (let k = 0; k < 4; k++) out[i * 4 + k] = layer[i * 4 + k]; }
  return out;
}

// outline pass: where front/back pixels touch transparent, add outline
function outline(img: Uint8Array): Uint8Array {
  const o = img.slice();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (img[i + 3]) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = (Y * W + X) * 4; if (img[j + 3] && !(img[j] === 0x1d && img[j + 1] === 0x1a)) { const [r, g, b] = hex(OL); o[i] = r; o[i + 1] = g; o[i + 2] = b; o[i + 3] = 255; break; } } }
  return o;
}

const imgs = defs.map((d) => ({ d, png: compose(d) }));
// contact sheet 6 cols x 2 rows at 8x
const S = 8, COLS = 6, ROWS = 2, BG = [0xdf, 0xe6, 0xee];
const SW = W * S * COLS, SH = H * S * ROWS; const sheet = new Uint8Array(SW * SH * 4);
for (let i = 0; i < SW * SH; i++) { sheet[i * 4] = BG[0]; sheet[i * 4 + 1] = BG[1]; sheet[i * 4 + 2] = BG[2]; sheet[i * 4 + 3] = 255; }
imgs.forEach(({ png }, n) => { const cx = (n % COLS) * W * S, cy = Math.floor(n / COLS) * H * S; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const si = (y * W + x) * 4; if (!png[si + 3]) continue; for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) { const o = ((cy + y * S + dy) * SW + cx + x * S + dx) * 4; for (let k = 0; k < 4; k++) sheet[o + k] = png[si + k]; } } });
writePng('sheet.png', SW, SH, sheet);
// html
import { deflateSync } from 'node:zlib';
const b64 = (png: Uint8Array) => { writePng('_t.png', W, H, png); return readFileSync('_t.png').toString('base64'); };
const cards = imgs.map(({ d, png }) => `<figure class="${d.kind === 'Vilão' ? 'v' : 'h'}"><div class="stage"><img class="big" src="data:image/png;base64,${b64(png)}"><img class="small" src="data:image/png;base64,${b64(png)}"></div><figcaption><b>${d.name}</b><span class="tag">${d.kind}</span><em>${d.note}</em></figcaption></figure>`).join('\n');
writeFileSync('mockups.html', `<!doctype html><meta charset="utf-8"><title>Habblaud — modelos de personagens (mockup)</title><style>
body{font:14px system-ui,sans-serif;background:#1c2230;color:#e8edf5;margin:0;padding:24px}h1{font-size:20px;margin:0 0 4px}p{color:#9fb0c8;margin:0 0 20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}figure{margin:0;background:#262e40;border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px}
.stage{background:#dfe6ee;border-radius:8px;display:flex;align-items:flex-end;justify-content:space-around;padding:10px 6px}img{image-rendering:pixelated}.big{width:192px;height:228px}.small{width:64px;height:76px}
figcaption{display:flex;flex-direction:column;gap:3px}.tag{font-size:11px;padding:1px 7px;border-radius:9px;align-self:flex-start;background:#3a8f5a}.v .tag{background:#a63a3a}em{color:#9fb0c8;font-style:normal;font-size:12px}
</style><h1>Modelos de personagens (mockup)</h1><p>Mesmo sprite do Habblaud (24×34) com peças novas desenhadas por cima. À esquerda ampliado, à direita no tamanho aproximado do escritório.</p><div class="grid">${cards}</div>`);
console.log('ok', imgs.length);
