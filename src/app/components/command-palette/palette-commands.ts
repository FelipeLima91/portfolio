import { PUBLISHED_ARTICLES } from '../../pages/artigos/artigos.data';
import { SOCIAL_LINKS } from '../../pages/contato/contato.data';
import { SKILL_GROUPS } from '../../pages/curriculo/curriculo.data';
import { PROJECTS, projectAnchorId } from '../../pages/projetos/projetos.data';
import { IA_SECTIONS } from '../../pages/resumo/ia-panel/ia-stack.data';

export type PaletteGroup = 'Seções' | 'Ações' | 'IA' | 'Projetos' | 'Artigos' | 'Competências';

export interface PaletteCommand {
  id: string;
  group: PaletteGroup;
  label: string;
  /** Texto auxiliar à direita (ex: categoria do projeto). */
  hint: string;
  icon: string;
  /** Termos extras para a busca, que não aparecem na tela. */
  keywords: string[];
  run: () => void;
}

/**
 * O que a paleta sabe fazer. A lista de comandos só "pede" essas ações;
 * quem as implementa é o componente. Isso deixa a lista fácil de testar.
 */
export interface PaletteActions {
  goToSection(sectionId: string): void;
  goToElement(elementId: string): void;
  openIaTab(blockId?: string): void;
  openArticle(articleId: string): void;
  toggleTheme(): void;
  copyEmail(): void;
  openUrl(url: string): void;
}

/** Ordem dos grupos na lista de resultados. */
export const GROUP_ORDER: PaletteGroup[] = ['Seções', 'Ações', 'IA', 'Projetos', 'Artigos', 'Competências'];

/** Grupos exibidos quando o campo de busca está vazio. */
export const DEFAULT_GROUPS: PaletteGroup[] = ['Seções', 'Ações'];

export function buildCommands(actions: PaletteActions): PaletteCommand[] {
  const sections: PaletteCommand[] = [
    { id: 'resumo', label: 'Início', hint: 'felipe-lima.ts', icon: 'pi-home', keywords: ['topo', 'resumo', 'sobre'] },
    { id: 'curriculo', label: 'Currículo', hint: '01', icon: 'pi-briefcase', keywords: ['experiencia', 'trajetoria', 'itau', 'formacao'] },
    { id: 'projetos', label: 'Projetos', hint: '02', icon: 'pi-th-large', keywords: ['portfolio', 'aplicacoes'] },
    { id: 'artigos', label: 'Artigos', hint: '03', icon: 'pi-book', keywords: ['blog', 'notas tecnicas'] },
    { id: 'contato', label: 'Contato', hint: '04', icon: 'pi-envelope', keywords: ['email', 'falar', 'conversar'] },
  ].map((section) => ({
    ...section,
    id: `secao-${section.id}`,
    group: 'Seções' as const,
    label: `Ir para ${section.label}`,
    run: () => actions.goToSection(section.id),
  }));

  const quickActions: PaletteCommand[] = [
    {
      id: 'acao-ia',
      group: 'Ações',
      label: 'Abrir ia-stack.md',
      hint: 'stack de IA',
      icon: 'pi-sparkles',
      keywords: ['ia', 'inteligencia artificial', 'agentes', 'ascii'],
      run: () => actions.openIaTab(),
    },
    {
      id: 'acao-tema',
      group: 'Ações',
      label: 'Alternar tema claro/escuro',
      hint: 'tema',
      icon: 'pi-moon',
      keywords: ['dark mode', 'modo noturno', 'modo claro', 'tema'],
      run: () => actions.toggleTheme(),
    },
    {
      id: 'acao-email',
      group: 'Ações',
      label: 'Copiar e-mail',
      hint: 'contato',
      icon: 'pi-copy',
      keywords: ['email', 'contato', 'mensagem'],
      run: () => actions.copyEmail(),
    },
    ...SOCIAL_LINKS.filter((link) => link.external).map((link) => ({
      id: `acao-${link.name.toLowerCase()}`,
      group: 'Ações' as const,
      label: `Abrir ${link.name}`,
      hint: link.handle,
      icon: link.icon.replace('pi ', ''),
      keywords: ['contato', 'rede social'],
      run: () => actions.openUrl(link.url),
    })),
  ];

  const iaBlocks: PaletteCommand[] = IA_SECTIONS.map((section) => ({
    id: `ia-${section.id}`,
    group: 'IA',
    label: `ia-stack.md › ${section.title}`,
    hint: section.items.map((item) => item.name).slice(0, 2).join(', '),
    icon: 'pi-sparkles',
    keywords: section.items.flatMap((item) => [item.name, item.badge, ...item.tags]),
    run: () => actions.openIaTab(section.id),
  }));

  const projects: PaletteCommand[] = PROJECTS.map((project) => ({
    id: `projeto-${projectAnchorId(project.title)}`,
    group: 'Projetos',
    label: project.title,
    hint: project.category,
    icon: 'pi-folder',
    keywords: [...project.tags, project.description],
    run: () => actions.goToElement(projectAnchorId(project.title)),
  }));

  const articles: PaletteCommand[] = PUBLISHED_ARTICLES.map((article) => ({
    id: `artigo-${article.id}`,
    group: 'Artigos',
    label: article.title,
    hint: article.readingTime,
    icon: 'pi-file',
    keywords: [article.topic, article.summary, ...article.sections.map((section) => section.heading)],
    run: () => actions.openArticle(article.id),
  }));

  const skills: PaletteCommand[] = SKILL_GROUPS.flatMap((group) =>
    group.items.map((skill) => ({
      id: `skill-${normalizeId(skill)}`,
      group: 'Competências' as const,
      label: skill,
      hint: group.category,
      icon: 'pi-check-circle',
      keywords: [group.category],
      run: () => actions.goToElement('competencias'),
    })),
  );

  return [...sections, ...quickActions, ...iaBlocks, ...projects, ...articles, ...skills];
}

function normalizeId(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}
