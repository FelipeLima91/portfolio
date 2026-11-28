import { renderBlockText, splitRuns } from './block-font';
import { IA_WORDMARKS } from './ia-stack.data';

describe('block-font', () => {
  it('gera 6 linhas com a mesma largura para cada letreiro', () => {
    for (const { word } of IA_WORDMARKS) {
      const rows = renderBlockText(word);
      expect(rows.length).toBe(6);
      rows.forEach((row) => expect(row.length).toBe(rows[0].length));
    }
  });

  it('lança erro para letras que não existem na fonte', () => {
    expect(() => renderBlockText('XYZ')).toThrow();
  });

  it('separa blocos cheios da sombra sem perder caracteres', () => {
    const runs = splitRuns('██╗ █');
    expect(runs.map((run) => run.kind)).toEqual(['fill', 'shadow', 'fill']);
    expect(runs.map((run) => run.text).join('')).toBe('██╗ █');
  });
});
