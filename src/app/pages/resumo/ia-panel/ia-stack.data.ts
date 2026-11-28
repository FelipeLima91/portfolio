import { AsciiLine, AsciiSection, seg } from './ascii-art';

/**
 * Conteúdo da aba "ia-stack.md".
 * Para adicionar uma ferramenta nova basta incluir um item aqui:
 * as caixas ASCII se ajustam sozinhas.
 */

/** Letreiro "IA" (fonte figlet "standard") com um "prompt" ao lado. */
export const IA_BANNER: AsciiLine[] = [
  [seg(' ___    _    ', 'accent'), seg('   $ ', 'muted'), seg('felipe --ia', 'keyword')],
  [seg('|_ _|  / \\   ', 'accent')],
  [seg(' | |  / _ \\  ', 'accent'), seg('   agentes de IA + MCP', 'string')],
  [seg(' | | / ___ \\ ', 'accent'), seg('   automação de ponta a ponta', 'string')],
  [seg('|___/_/   \\_\\', 'accent'), seg('   entregas validadas por testes', 'string')],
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

/** Linha final: o fluxo completo em uma frase. */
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
