import { InlineCodePipe } from './inline-code.pipe';

describe('InlineCodePipe', () => {
  it('separa texto normal de trechos entre crases', () => {
    expect(new InlineCodePipe().transform('rode `npm test` agora')).toEqual([
      { text: 'rode ', code: false },
      { text: 'npm test', code: true },
      { text: ' agora', code: false },
    ]);
  });

  it('texto sem crases vira um pedaço só', () => {
    expect(new InlineCodePipe().transform('sem código')).toEqual([{ text: 'sem código', code: false }]);
  });
});
