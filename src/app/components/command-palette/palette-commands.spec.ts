import { scoreMatch } from './fuzzy-search';
import { PaletteActions, buildCommands } from './palette-commands';

function fakeActions(): PaletteActions & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    goToSection: (id) => calls.push(`section:${id}`),
    goToElement: (id) => calls.push(`element:${id}`),
    openIaTab: (block) => calls.push(`ia:${block ?? ''}`),
    openArticle: () => calls.push('article'),
    toggleTheme: () => calls.push('theme'),
    copyEmail: () => calls.push('email'),
    openUrl: (url) => calls.push(`url:${url}`),
  };
}

describe('buildCommands', () => {
  it('indexa seções, ações, IA, projetos, artigo e competências', () => {
    const groups = new Set(buildCommands(fakeActions()).map((command) => command.group));
    expect([...groups]).toEqual(['Seções', 'Ações', 'IA', 'Projetos', 'Artigos', 'Competências']);
  });

  it('busca "playwright" encontra projeto, artigo e competência', () => {
    const found = buildCommands(fakeActions())
      .filter((command) => scoreMatch('playwright', command.label, command.keywords) > 0)
      .map((command) => command.group);
    expect(found).toContain('Projetos');
    expect(found).toContain('Artigos');
    expect(found).toContain('Competências');
  });

  it('cada comando chama a ação certa', () => {
    const actions = fakeActions();
    const commands = buildCommands(actions);
    commands.find((c) => c.label === 'Ir para Projetos')?.run();
    commands.find((c) => c.label === 'ASSP - Associação dos Surdos de SP')?.run();
    commands.find((c) => c.label === 'ia-stack.md › SDD + harness')?.run();
    expect(actions.calls).toEqual(['section:projetos', 'element:projeto-assp-associacao-dos-surdos-de-sp', 'ia:sdd-harness']);
  });
});
