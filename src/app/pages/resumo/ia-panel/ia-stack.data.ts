import { AsciiLine, AsciiSection, box, seg } from './ascii-art';

/**
 * Conteúdo da aba "ia-stack.md", inspirado na tela inicial do Claude Code CLI:
 * caixa de boas-vindas, letreiros grandes, dicas, conteúdo e o campo de input.
 * Para adicionar uma ferramenta nova basta incluir um item aqui:
 * as caixas se ajustam sozinhas.
 */

/** Caixa de boas-vindas, no padrão "✻ Welcome to Claude Code!". */
export const IA_WELCOME: AsciiLine[] = box([
  [seg('✻', 'spark'), seg(' Bem-vindo ao '), seg('ia-stack', 'accent'), seg(' do Felipe!')],
  [],
  [seg('  /help', 'keyword'), seg(' para ajuda, ', 'muted'), seg('/stack', 'keyword'), seg(' para ver', 'muted')],
  [seg('  as ferramentas que eu uso no dia a dia', 'muted')],
  [],
  [seg('  cwd: ', 'muted'), seg('~/felipe/ia-stack', 'string')],
]);

/** Ferramentas exibidas em letreiros grandes (fonte ANSI Shadow). */
export interface IaWordmark {
  id: 'claude' | 'devin' | 'antigravity';
  /** Texto do letreiro — só letras existentes em `block-font.ts`. */
  word: string;
  company: string;
  tagline: string;
}

export const IA_WORDMARKS: IaWordmark[] = [
  {
    id: 'claude',
    word: 'CLAUDE CODE',
    company: 'Anthropic',
    tagline: 'agente de código no terminal e na nuvem',
  },
  {
    id: 'devin',
    word: 'DEVIN',
    company: 'Cognition',
    tagline: 'engenheiro de software autônomo',
  },
  {
    id: 'antigravity',
    word: 'ANTIGRAVITY',
    company: 'Google',
    tagline: 'IDE agent-first com agentes em paralelo',
  },
];

/** Bloco de dicas, no padrão "Tips for getting started" do Claude Code. */
export const IA_TIPS: AsciiLine[] = [
  [seg(' Como eu trabalho com IA:', 'default')],
  [],
  [seg(' 1. ', 'muted'), seg('Conecto o agente ao contexto real via '), seg('MCP', 'keyword')],
  [seg(' 2. ', 'muted'), seg('Automatizo o fluxo da '), seg('issue', 'keyword'), seg(' ao '), seg('PR', 'keyword')],
  [seg(' 3. ', 'muted'), seg('Só entrego quando os '), seg('testes', 'ok'), seg(' passam')],
  [seg(' 4. ', 'muted'), seg('Revisão humana sempre no final')],
];

export const IA_SECTIONS: AsciiSection[] = [
  {
    id: 'agentes',
    title: 'agentes de IA',
    items: [
      {
        name: 'Claude Code',
        badge: 'uso diário',
        description:
          'Agente no terminal e na nuvem: lê o repositório, planeja, edita, roda os testes e abre o PR.',
        tags: ['skills', 'hooks', 'subagentes', 'code-review'],
      },
      {
        name: 'Devin',
        badge: 'uso',
        description:
          'Engenheiro autônomo: recebe a tarefa, trabalha em sandbox própria e entrega o PR para revisão.',
        tags: ['tarefas-longas', 'sandbox', 'pr'],
      },
      {
        name: 'Antigravity',
        badge: 'uso',
        description:
          'IDE agent-first: orquestra agentes em paralelo no editor, no terminal e no navegador.',
        tags: ['multi-agente', 'ide', 'browser'],
      },
    ],
  },
  {
    id: 'mcp',
    title: 'MCP - Model Context Protocol',
    items: [
      {
        name: 'Criar servidores MCP',
        badge: 'criar',
        description:
          'Exponho APIs e dados internos como tools e resources tipados, prontos para qualquer agente.',
        tags: ['typescript', 'tools', 'resources'],
      },
      {
        name: 'Conectar agentes',
        badge: 'usar',
        description:
          'Integro agentes a GitHub, issues, documentos e navegador para trabalharem com contexto real.',
        tags: ['github', 'docs', 'playwright'],
      },
    ],
  },
  {
    id: 'automacao',
    title: 'automação',
    items: [
      {
        name: 'Fluxo issue -> PR',
        badge: 'automatizo',
        description:
          'Da issue ao pull request: o agente implementa, documenta e responde aos comentários do review.',
        tags: ['github-actions', 'ci-cd'],
      },
      {
        name: 'Hooks, skills e comandos',
        badge: 'crio',
        description:
          'Regras do projeto viram automação: hooks antes e depois de cada ação, skills e slash commands.',
        tags: ['hooks', 'skills', 'slash-commands'],
      },
    ],
  },
  {
    id: 'testes',
    title: 'validação de testes',
    items: [
      {
        name: 'Testes gerados e executados',
        badge: 'valido',
        description:
          'O agente escreve e roda testes unitários e e2e, e só considera a tarefa pronta quando passam.',
        tags: ['vitest', 'playwright', 'tdd'],
      },
      {
        name: 'Quality gate',
        badge: 'exijo',
        description:
          'Build, testes e revisão antes do merge, sempre com um humano no loop aprovando a entrega.',
        tags: ['ci', 'code-review', 'human-in-the-loop'],
      },
    ],
  },
];

/** O fluxo completo em uma linha. */
export const IA_PIPELINE: AsciiLine = [
  seg('issue', 'keyword'),
  seg(' -> ', 'muted'),
  seg('agente', 'keyword'),
  seg(' + ', 'muted'),
  seg('MCP', 'keyword'),
  seg(' -> ', 'muted'),
  seg('testes', 'ok'),
  seg(' -> ', 'muted'),
  seg('PR', 'keyword'),
  seg(' -> ', 'muted'),
  seg('review', 'accent'),
];

/** Campo de input do Claude Code, com cursor piscando e uma sugestão. */
export const IA_INPUT: AsciiLine[] = box([
  [seg('> ', 'default'), seg(' ', 'cursor'), seg('Tente "crie um servidor MCP"', 'muted')],
]);
