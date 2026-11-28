import { BOX_WIDTH, boxBottom, boxRow, boxTop, lineLength, renderSection, seg, wrapText } from './ascii-art';
import { IA_INPUT, IA_SECTIONS, IA_WELCOME } from './ia-stack.data';

describe('ascii-art', () => {
  it('wrapText quebra o texto sem cortar palavras', () => {
    const lines = wrapText('um dois tres quatro cinco', 9);
    expect(lines).toEqual(['um dois', 'tres', 'quatro', 'cinco']);
    lines.forEach((line) => expect(line.length).toBeLessThanOrEqual(9));
  });

  it('topo, linha e base da caixa têm sempre a mesma largura', () => {
    expect(lineLength(boxTop('titulo'))).toBe(BOX_WIDTH);
    expect(lineLength(boxRow([seg('conteudo')]))).toBe(BOX_WIDTH);
    expect(lineLength(boxBottom())).toBe(BOX_WIDTH);
  });

  it('lança erro se o conteúdo não couber na caixa', () => {
    expect(() => boxRow([seg('x'.repeat(BOX_WIDTH))])).toThrow();
  });

  it('todas as seções de IA renderizam caixas alinhadas', () => {
    for (const section of IA_SECTIONS) {
      const lines = renderSection(section);
      lines.forEach((line) => expect(lineLength(line)).toBe(BOX_WIDTH));
    }
  });

  it('caixa de boas-vindas e campo de input também ficam alinhados', () => {
    [...IA_WELCOME, ...IA_INPUT].forEach((line) => expect(lineLength(line)).toBe(BOX_WIDTH));
  });
});
