import { describe, expect, it } from 'vitest';
import { imagePathsInInput, imagePathsInText, uniqueImages } from './terminal-images';

describe('imagePathsInText', () => {
  it('acha caminho absoluto com espaços depois de "→"', () => {
    const text = '1 file delivered\n  /home/u/Área de Trabalho/Habblaud/.playwright-mcp/a.png → file_uuid: x';
    expect(imagePathsInText(text)).toEqual(['/home/u/Área de Trabalho/Habblaud/.playwright-mcp/a.png']);
  });

  it('começa no último caminho quando há texto antes', () => {
    expect(imagePathsInText('Anexo: /foo e /bar/baz.png')).toEqual(['/bar/baz.png']);
  });

  it('resolve link relativo de markdown pelo cwd', () => {
    expect(imagePathsInText('- [Screenshot](.playwright-mcp/x.png)', '/proj')).toEqual(['/proj/.playwright-mcp/x.png']);
    expect(imagePathsInText('- [Screenshot](.playwright-mcp/x.png)')).toEqual([]);
  });

  it('acha vídeos pelas extensões mp4, webm e mov', () => {
    expect(imagePathsInText('Gravei /tmp/demo.mp4 e /tmp/b.webm')).toEqual(['/tmp/demo.mp4', '/tmp/b.webm']);
    expect(imagePathsInText('- [Vídeo](out/c.mov)', '/proj')).toEqual(['/proj/out/c.mov']);
  });

  it('ignora outras extensões', () => {
    expect(imagePathsInText('/a/b.txt e /a/c.pdf')).toEqual([]);
  });
});

describe('imagePathsInInput', () => {
  it('lê valores de texto do input, inclusive em listas', () => {
    expect(imagePathsInInput({ files: ['/tmp/a.png', 'b.jpg'], caption: 'oi' }, '/proj')).toEqual(['/tmp/a.png', '/proj/b.jpg']);
  });
});

describe('uniqueImages', () => {
  it('tira repetidos, limita a 6 e devolve undefined sem imagens', () => {
    expect(uniqueImages(['/a.png', '/a.png'])).toEqual(['/a.png']);
    expect(uniqueImages(Array.from({ length: 9 }, (_, i) => `/${i}.png`))).toHaveLength(6);
    expect(uniqueImages([])).toBeUndefined();
  });
});
