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
  id: 'claude' | 'copilot' | 'devin' | 'antigravity';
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
    id: 'copilot',
    word: 'COPILOT',
    company: 'GitHub',
    tagline: 'do autocomplete ao agent mode e coding agent',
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
  [seg(' 1. ', 'muted'), seg('Começo pelo '), seg('system design', 'keyword'), seg(' e pela '), seg('spec', 'keyword')],
  [seg(' 2. ', 'muted'), seg('Monto o '), seg('harness', 'keyword'), seg(': regras, hooks e permissões')],
  [seg(' 3. ', 'muted'), seg('Conecto o agente ao contexto real via '), seg('MCP', 'keyword')],
  [seg(' 4. ', 'muted'), seg('Só entrego quando os '), seg('testes', 'ok'), seg(' passam')],
  [seg(' 5. ', 'muted'), seg('Revisão humana sempre no final')],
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
        name: 'GitHub Copilot',
        badge: 'domino',
        description:
          'Do autocomplete ao agent mode no VS Code e ao coding agent: implementa issues, abre PRs e faz code review.',
        tags: ['vscode', 'agent-mode', 'coding-agent', 'code-review'],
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
    id: 'sdd-harness',
    title: 'SDD + harness',
    items: [
      {
        name: 'Spec-Driven Development',
        badge: 'pratico',
        description:
          'A spec vem antes do código: requisitos, critérios de aceite e plano viram a fonte de verdade que guia o agente.',
        tags: ['spec', 'plano', 'tarefas', 'criterios-de-aceite'],
      },
      {
        name: 'Harness engineering',
        badge: 'construo',
        description:
          'Monto o ambiente em volta do agente: regras do projeto, permissões, hooks e checagens para entregar rápido e com segurança.',
        tags: ['claude-md', 'agents-md', 'guardrails', 'permissoes'],
      },
      {
        name: 'Context engineering',
        badge: 'aplico',
        description:
          'Dou ao agente o contexto certo (docs, specs e ferramentas) sem poluir a janela de contexto.',
        tags: ['contexto', 'subagentes', 'mcp'],
      },
    ],
  },
  {
    id: 'system-design',
    title: 'system design front-end',
    items: [
      {
        name: 'System Design front-end',
        badge: 'crio',
        description:
          'Desenho a arquitetura antes do código: componentes, rotas, estado, dados, integrações e acessibilidade.',
        tags: ['arquitetura', 'componentes', 'estado', 'a11y'],
      },
      {
        name: 'Case: ASSP',
        badge: 'ponta a ponta',
        description:
          'Fiz todo o System Design do front-end da plataforma da Associação dos Surdos de SP, em Angular e Firebase.',
        tags: ['angular', 'firebase', 'inclusao'],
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
        name: 'Regressão visual com Playwright',
        badge: 'automatizo',
        description:
          'Automação que tira print de cada tela e compara com a versão aprovada: mudou sem querer, o teste quebra.',
        tags: ['playwright', 'testes-regressivos', 'screenshots'],
      },
      {
        name: 'Acessibilidade com Playwright',
        badge: 'valido',
        description:
          'Print de cada tela com o foco desenhado em cada elemento e a sequência do Tab numerada e ligada por linhas:',
        diagram: [
          [],
          [
            seg('[1]', 'accent'),
            seg('──>', 'muted'),
            seg('[2]', 'accent'),
            seg('──>', 'muted'),
            seg('[3]', 'accent'),
            seg('──>', 'muted'),
            seg('[4]', 'accent'),
            seg('  ordem do Tab', 'comment'),
          ],
          [seg('^^^   ^^^   ^^^   ^^^', 'ok'), seg('  foco visível', 'comment')],
          [],
        ],
        tags: ['a11y', 'foco', 'navegacao-por-teclado', 'wcag'],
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
  seg('spec', 'keyword'),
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
