// Folha de conferência dos personagens prontos: cada preset de frente, de costas e de lado, ampliado.
// Uso: npx tsx scripts/characters-sheet.ts <saida.png>
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { deflateSync } from 'node:zlib';
import type { Appearance, Dir } from '../client/src/art/api';
import { ALL_PRESETS, type CharacterPreset } from '../client/src/art/characters';
import { CHAR_H, CHAR_W, renderCharacter } from '../client/src/art/character/render';

const SCALE = 6;
const GAP = 2;
const VIEWS: readonly Dir[] = ['down', 'up', 'left'];
const BACKGROUND: readonly [number, number, number] = [0xdf, 0xe6, 0xee];

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 'ascii');
  const body = Buffer.concat([head.subarray(4), Buffer.from(data)]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([head.subarray(0, 4), body, crc]);
}

export function encodePng(width: number, height: number, rgba: Uint8Array): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    Buffer.from(rgba.buffer, rgba.byteOffset + y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1);
  }
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([signature, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', new Uint8Array())]);
}

function appearanceOf(p: CharacterPreset): Appearance {
  return { ...p.base, lanyard: null, gear: p.gear, look: p.look };
}

export function renderSheet(presets: readonly CharacterPreset[]): { width: number; height: number; rgba: Uint8Array } {
  const cellW = CHAR_W * SCALE;
  const cellH = CHAR_H * SCALE;
  const rows = Math.max(1, presets.length);
  const width = VIEWS.length * cellW + (VIEWS.length + 1) * GAP * SCALE;
  const height = rows * cellH + (rows + 1) * GAP * SCALE;
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    rgba[i * 4] = BACKGROUND[0];
    rgba[i * 4 + 1] = BACKGROUND[1];
    rgba[i * 4 + 2] = BACKGROUND[2];
    rgba[i * 4 + 3] = 255;
  }
  presets.forEach((preset, row) => {
    VIEWS.forEach((dir, col) => {
      const sprite = renderCharacter({ appearance: appearanceOf(preset), dir, pose: 'stand', frame: 0 });
      const ox = GAP * SCALE + col * (cellW + GAP * SCALE);
      const oy = GAP * SCALE + row * (cellH + GAP * SCALE);
      for (let y = 0; y < CHAR_H; y++) {
        for (let x = 0; x < CHAR_W; x++) {
          const si = (y * CHAR_W + x) * 4;
          const alpha = sprite.buf.data[si + 3] / 255;
          if (alpha === 0) continue;
          for (let dy = 0; dy < SCALE; dy++) {
            for (let dx = 0; dx < SCALE; dx++) {
              const di = ((oy + y * SCALE + dy) * width + ox + x * SCALE + dx) * 4;
              for (let k = 0; k < 3; k++) rgba[di + k] = Math.round(sprite.buf.data[si + k] * alpha + rgba[di + k] * (1 - alpha));
            }
          }
        }
      }
    });
  });
  return { width, height, rgba };
}

export function writeSheet(out: string, presets: readonly CharacterPreset[] = ALL_PRESETS): void {
  const sheet = renderSheet(presets);
  writeFileSync(out, encodePng(sheet.width, sheet.height, sheet.rgba));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const out = process.argv[2];
  if (!out) {
    console.error('Uso: npx tsx scripts/characters-sheet.ts <saida.png>');
    process.exit(1);
  }
  writeSheet(resolve(out));
  console.log(`${ALL_PRESETS.length} personagens em ${resolve(out)}`);
}
