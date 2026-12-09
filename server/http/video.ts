import { createReadStream } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';

export const VIDEO_MAX_BYTES = 200 * 1024 * 1024;

export interface ByteRange {
  start: number;
  end: number;
}

export function parseRange(header: string | undefined, size: number): ByteRange | 'invalid' | undefined {
  if (!header || header.includes(',')) return undefined;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === '' && m[2] === '')) return 'invalid';
  if (size === 0) return 'invalid';
  if (m[1] === '') {
    const tail = Number(m[2]);
    return tail === 0 ? 'invalid' : { start: Math.max(0, size - tail), end: size - 1 };
  }
  const start = Number(m[1]);
  const end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  return start >= size || end < start ? 'invalid' : { start, end };
}

export function sendVideo(req: IncomingMessage, res: ServerResponse, file: string, size: number, type: string, name: string): void {
  const range = parseRange(req.headers.range, size);
  const base = {
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, max-age=300',
    'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(name)}`,
  };
  if (range === 'invalid') {
    res.writeHead(416, { ...base, 'Content-Range': `bytes */${size}` });
    res.end();
    return;
  }
  const part = range ?? { start: 0, end: size - 1 };
  res.writeHead(range ? 206 : 200, {
    ...base,
    'Content-Length': size === 0 ? 0 : part.end - part.start + 1,
    ...(range ? { 'Content-Range': `bytes ${part.start}-${part.end}/${size}` } : {}),
  });
  if (req.method === 'HEAD' || size === 0) {
    res.end();
    return;
  }
  const stream = createReadStream(file, part);
  stream.on('error', () => res.destroy());
  res.on('close', () => stream.destroy());
  stream.pipe(res);
}
