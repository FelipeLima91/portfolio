import { isSubsequence, normalize, scoreMatch } from './fuzzy-search';

describe('fuzzy-search', () => {
  it('normalize remove acentos e deixa minúsculo', () => {
    expect(normalize('  Acessibilidade & Automação ')).toBe('acessibilidade & automacao');
  });

  it('isSubsequence aceita letras faltando, na ordem certa', () => {
    expect(isSubsequence('plywrght', 'playwright')).toBe(true);
    expect(isSubsequence('thgirw', 'playwright')).toBe(false);
  });

  it('começo do título pontua mais que palavra-chave', () => {
    const title = scoreMatch('play', 'Playwright');
    const keyword = scoreMatch('play', 'Auditoria de teclado', ['Playwright']);
    expect(title).toBeGreaterThan(keyword);
    expect(keyword).toBeGreaterThan(0);
  });

  it('ignora acentos e aceita erro de digitação com letras faltando', () => {
    expect(scoreMatch('automacao', 'Automação')).toBeGreaterThan(0);
    expect(scoreMatch('plywrght', 'Playwright')).toBeGreaterThan(0);
  });

  it('todas as palavras digitadas precisam combinar', () => {
    expect(scoreMatch('assp angular', 'ASSP', ['Angular', 'Firebase'])).toBeGreaterThan(0);
    expect(scoreMatch('assp react', 'ASSP', ['Angular', 'Firebase'])).toBe(0);
  });

  it('com letras faltando, o título parecido vem antes da palavra-chave parecida', () => {
    expect(scoreMatch('plywrght', 'Playwright')).toBeGreaterThan(
      scoreMatch('plywrght', 'validação de testes', ['playwright']),
    );
  });
});
