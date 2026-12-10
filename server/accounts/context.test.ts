import { existsSync, utimesSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { tempDir } from '../test/fixtures';
import { ContextReader, parseContextFile } from './context';

const NOW = Date.parse('2026-12-08T12:00:00Z');

function record(over: Record<string, unknown> = {}): string {
  return JSON.stringify({ sessionId: 's1', percent: 62, tokens: 124_000, window: 200_000, fetchedAt: NOW - 30_000, ...over });
}

describe('parseContextFile', () => {
  it('registro válido vira contexto exato', () => {
    expect(parseContextFile(record(), NOW)).toEqual({
      sessionId: 's1',
      info: { percent: 62, tokens: 124_000, window: 200_000, source: 'exact' },
      fetchedAt: NOW - 30_000,
    });
  });

  it('janela de 1M no registro vira a base de 400k do Claude Code', () => {
    expect(parseContextFile(record({ percent: 62, tokens: 246_866, window: 1_000_000 }), NOW)?.info).toEqual({ percent: 62, tokens: 246_866, window: 400_000, source: 'exact' });
  });

  it('limita a porcentagem a 0–100', () => {
    expect(parseContextFile(record({ percent: 150 }), NOW)?.info.percent).toBe(100);
    expect(parseContextFile(record({ percent: -3 }), NOW)?.info.percent).toBe(0);
  });

  it('porcentagem ausente, nula ou textual, JSON cortado e sessão vazia não valem', () => {
    expect(parseContextFile(record({ percent: null }), NOW)).toBeUndefined();
    expect(parseContextFile(record({ percent: 'x' }), NOW)).toBeUndefined();
    expect(parseContextFile(record({ sessionId: '' }), NOW)).toBeUndefined();
    expect(parseContextFile('{"sessionId":"s1","perc', NOW)).toBeUndefined();
  });

  it('lê o effort do registro', () => {
    expect(parseContextFile(record({ effort: 'medium' }), NOW)?.info.effort).toBe('medium');
  });

  it('effort que não é texto, ou é vazio, é ignorado', () => {
    for (const effort of [5, null, '', '   ', { level: 'high' }]) {
      expect(parseContextFile(record({ effort }), NOW)?.info).not.toHaveProperty('effort');
    }
  });

  it('fetchedAt no futuro é limitado a agora', () => {
    expect(parseContextFile(record({ fetchedAt: NOW + 60_000 }), NOW)?.fetchedAt).toBe(NOW);
  });
});

describe('ContextReader', () => {
  let tmp: ReturnType<typeof tempDir>;
  beforeEach(() => {
    tmp = tempDir();
  });
  afterEach(() => tmp.cleanup());

  it('lê os registros por sessão', () => {
    writeFileSync(join(tmp.dir, 's1.json'), record());
    writeFileSync(join(tmp.dir, 's2.json'), record({ sessionId: 's2', percent: 10 }));
    const map = new ContextReader(tmp.dir).read(NOW);
    expect(map.get('s1')?.percent).toBe(62);
    expect(map.get('s2')?.percent).toBe(10);
  });

  it('omite registro parado há mais de 10 minutos', () => {
    writeFileSync(join(tmp.dir, 's1.json'), record({ fetchedAt: NOW - 11 * 60_000 }));
    expect(new ContextReader(tmp.dir).read(NOW).size).toBe(0);
  });

  it('apaga arquivo com mais de 24 horas', () => {
    const file = join(tmp.dir, 's1.json');
    writeFileSync(file, record());
    const old = new Date(NOW - 25 * 3_600_000);
    utimesSync(file, old, old);
    new ContextReader(tmp.dir).read(NOW);
    expect(existsSync(file)).toBe(false);
  });

  it('pasta inexistente dá mapa vazio', () => {
    expect(new ContextReader(join(tmp.dir, 'nao-existe')).read(NOW).size).toBe(0);
  });

  it('ignora arquivo maior que 64 KiB e arquivo pela metade', () => {
    writeFileSync(join(tmp.dir, 'grande.json'), record({ pad: 'x'.repeat(70_000) }));
    writeFileSync(join(tmp.dir, 'metade.json'), '{"sessionId":"s3","perc');
    expect(new ContextReader(tmp.dir).read(NOW).size).toBe(0);
  });

  it('arquivo que fica ilegível mantém o último registro bom', () => {
    const file = join(tmp.dir, 's1.json');
    writeFileSync(file, record());
    const reader = new ContextReader(tmp.dir);
    expect(reader.read(NOW).get('s1')?.percent).toBe(62);
    writeFileSync(file, '{"sessionId":"s1","perc');
    expect(reader.read(NOW).get('s1')?.percent).toBe(62);
  });
});
