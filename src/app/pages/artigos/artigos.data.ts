/** Imagem do artigo: versão leve na página e versão grande para ampliar. */
export interface ArticleFigure {
  src: string;
  fullSrc: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
}

/**
 * Cada pedaço de conteúdo do artigo é um "bloco" com um tipo.
 * O template escolhe como desenhar cada tipo (@switch). Assim o texto fica
 * separado da apresentação, e escrever um artigo novo é só preencher dados.
 *
 * Nos textos, trechos entre `crases` viram código destacado.
 */
export type ArticleBlock =
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'code'; label: string; code: string }
  | { type: 'prompt'; text: string }
  | { type: 'tip'; text: string }
  | { type: 'figure'; figure: ArticleFigure };

export interface ArticleSection {
  heading: string;
  blocks: ArticleBlock[];
}

export interface PublishedArticle {
  /** Usado na âncora (#artigo-<id>) e na busca Ctrl+K. */
  id: string;
  index: string;
  topic: string;
  title: string;
  summary: string;
  readingTime: string;
  sections: ArticleSection[];
  sourceLink: string;
  sourceLabel: string;
}

export interface UpcomingTopic {
  index: string;
  topic: string;
  title: string;
  summary: string;
}

const PORTFOLIO_URL = 'https://felipelima91.github.io/portfolio/';

const PLAYWRIGHT_FROM_ZERO: PublishedArticle = {
  id: 'playwright-do-zero',
  index: '01',
  topic: 'Tutorial para iniciantes',
  title: 'Playwright do zero: instale e peça para a IA criar seus testes',
  summary:
    'Passo a passo para quem nunca programou: instalar, rodar o primeiro teste, gravar cliques sem escrever código e os comandos certos para pedir ajuda à IA.',
  readingTime: '8 min de leitura',
  sourceLink: 'https://playwright.dev/docs/intro',
  sourceLabel: 'Documentação oficial do Playwright',
  sections: [
    {
      heading: 'O que é o Playwright (sem complicação)',
      blocks: [
        {
          type: 'p',
          text: 'Pense num robô que abre o navegador, clica, digita e confere se a página mostra o que deveria, do mesmo jeito que uma pessoa faria. Isso é o Playwright. Em vez de testar o site na mão a cada mudança, você escreve (ou pede para a IA escrever) o roteiro uma vez, e o robô repete quantas vezes precisar.',
        },
        {
          type: 'p',
          text: 'Não precisa saber programar para começar. Você vai usar o terminal, aquela janela onde se digitam comandos, e eu mostro cada comando e o que ele faz.',
        },
        {
          type: 'tip',
          text: 'Onde fica o terminal? No Windows, abra o menu Iniciar e procure "PowerShell". No Mac, aperte ⌘ + Espaço e digite "Terminal". No Linux, use Ctrl + Alt + T.',
        },
      ],
    },
    {
      heading: 'Passo 1: instale o Node.js',
      blocks: [
        {
          type: 'p',
          text: 'O Playwright roda em cima do Node.js, um programa gratuito. Entre em nodejs.org, baixe a versão marcada como LTS (a mais estável) e instale como qualquer programa, clicando em "Avançar".',
        },
        { type: 'p', text: 'Depois, feche e abra o terminal de novo e confira se deu certo:' },
        { type: 'code', label: 'Terminal', code: 'node -v\nnpm -v' },
        { type: 'p', text: 'Se aparecerem números de versão (por exemplo, `v22.11.0`), está tudo certo.' },
      ],
    },
    {
      heading: 'Passo 2: crie a pasta e instale o Playwright',
      blocks: [
        { type: 'p', text: 'Crie uma pasta para os testes, entre nela e rode o instalador oficial:' },
        { type: 'code', label: 'Terminal', code: 'mkdir meus-testes\ncd meus-testes\nnpm init playwright@latest' },
        {
          type: 'p',
          text: 'O instalador faz algumas perguntas. Na dúvida, aperte Enter para aceitar a resposta padrão:',
        },
        {
          type: 'list',
          items: [
            'TypeScript ou JavaScript? → TypeScript (padrão).',
            'Onde ficam os testes? → `tests` (padrão).',
            'Adicionar um workflow do GitHub Actions? → não, por enquanto.',
            'Instalar os navegadores do Playwright? → sim. Ele baixa Chromium, Firefox e WebKit.',
          ],
        },
        {
          type: 'p',
          text: 'No fim, a pasta terá um arquivo de configuração, `playwright.config.ts`, e um teste de exemplo em `tests/example.spec.ts`.',
        },
      ],
    },
    {
      heading: 'Passo 3: rode o primeiro teste',
      blocks: [
        { type: 'code', label: 'Terminal', code: 'npx playwright test' },
        {
          type: 'p',
          text: 'O robô roda o teste de exemplo nos três navegadores, sem abrir janelas. Para ver o relatório com o que passou e o que falhou:',
        },
        { type: 'code', label: 'Terminal', code: 'npx playwright show-report' },
        { type: 'p', text: 'E para assistir ao robô trabalhando, passo a passo, use o modo visual:' },
        { type: 'code', label: 'Terminal', code: 'npx playwright test --ui' },
      ],
    },
    {
      heading: 'Passo 4: grave um teste sem escrever código',
      blocks: [
        {
          type: 'p',
          text: 'O Playwright tem um gravador: você navega normalmente e ele escreve o código do teste enquanto você clica.',
        },
        { type: 'code', label: 'Terminal', code: `npx playwright codegen ${PORTFOLIO_URL}` },
        {
          type: 'p',
          text: 'Abrem duas janelas: o site e o código sendo gerado. Clique, preencha campos e, no fim, copie o código para um arquivo dentro da pasta `tests`, por exemplo `tests/portfolio.spec.ts`.',
        },
      ],
    },
    {
      heading: 'Como é um teste (dá para ler sem medo)',
      blocks: [
        { type: 'p', text: 'Este é um teste completo, que confere este portfólio. Mesmo sem programar, dá para entender:' },
        {
          type: 'code',
          label: 'tests/portfolio.spec.ts',
          code: `import { test, expect } from '@playwright/test';

test('a página inicial mostra o nome do Felipe', async ({ page }) => {
  await page.goto('${PORTFOLIO_URL}');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Felipe');
});`,
        },
        {
          type: 'list',
          items: [
            '`page.goto` abre o endereço.',
            '`getByRole` procura um elemento pelo papel dele na página (título, botão, link), do jeito que um leitor de tela enxerga.',
            '`expect` confere o resultado. Se não bater, o teste falha e o relatório mostra onde parou.',
          ],
        },
      ],
    },
    {
      heading: 'Pedindo para a IA: comandos prontos para copiar',
      blocks: [
        {
          type: 'p',
          text: 'Com um agente de IA no terminal ou no editor (Claude Code, GitHub Copilot e afins), você descreve o que quer em português e ele escreve, roda e corrige os testes. Abra o agente dentro da pasta `meus-testes` e experimente:',
        },
        {
          type: 'prompt',
          text: `Crie um teste Playwright em tests/portfolio.spec.ts que abra ${PORTFOLIO_URL} e confira se o título principal da página contém "Felipe". Depois rode com npx playwright test e me mostre o resultado.`,
        },
        {
          type: 'prompt',
          text: 'Rode npx playwright test. Se algum teste falhar, explique o motivo em linguagem simples e corrija.',
        },
        {
          type: 'prompt',
          text: 'Crie um teste de acessibilidade: aperte Tab 10 vezes na página inicial e confira se o elemento focado está sempre visível na tela.',
        },
        {
          type: 'prompt',
          text: 'Explique este erro como se eu nunca tivesse programado e diga o que fazer: [cole o erro aqui]',
        },
      ],
    },
    {
      heading: 'Dicas para a IA acertar de primeira',
      blocks: [
        {
          type: 'list',
          items: [
            'Seja específico: diga o endereço, o que clicar e o que deve aparecer na tela.',
            'Peça para ela rodar os testes, não só escrever. Teste que nunca rodou não prova nada.',
            'Peça explicações: "explique linha por linha" faz você aprender enquanto ela trabalha.',
            'Revise antes de aceitar. A IA acelera, mas quem aprova é você.',
          ],
        },
      ],
    },
    {
      heading: 'Se der erro',
      blocks: [
        {
          type: 'list',
          items: [
            '"node" ou "npx" não é reconhecido: o Node.js não foi instalado ou o terminal não foi reaberto. Instale de novo e abra um terminal novo.',
            'Erro dizendo que o navegador não foi encontrado: rode `npx playwright install` para baixar os navegadores.',
            'Um teste falhou: rode `npx playwright show-report` e veja em qual passo ele parou.',
          ],
        },
      ],
    },
  ],
};

const KEYBOARD_AUDIT: PublishedArticle = {
  id: 'navegacao-teclado-playwright',
  index: '02',
  topic: 'Acessibilidade & Automação',
  title: 'Como valido a navegação por teclado com Playwright',
  summary:
    'Um script que aperta Tab por mim, desenha o foco e a ordem de navegação de cada tela e já encontrou um bug real neste portfólio.',
  readingTime: '4 min de leitura',
  sourceLink: 'https://github.com/FelipeLima91/portfolio/blob/main/scripts/a11y-tab-order.mjs',
  sourceLabel: 'Ver o código completo no GitHub',
  sections: [
    {
      heading: 'O problema',
      blocks: [
        {
          type: 'p',
          text: 'Quem navega só pelo teclado depende de duas coisas: enxergar onde está o foco e percorrer a página numa ordem que faça sentido. Testar isso à mão, tela por tela, é lento, e é fácil esquecer de repetir a cada mudança. Por isso automatizei a checagem com Playwright.',
        },
      ],
    },
    {
      heading: 'O que o script faz',
      blocks: [
        {
          type: 'p',
          text: 'Ele abre a página, aperta Tab elemento por elemento e, a cada parada, anota a posição e o nome acessível do elemento focado. Depois verifica duas regras: se o foco tem indicação visual (outline ou box-shadow) e se o elemento está dentro da tela.',
        },
        {
          type: 'p',
          text: 'No final, desenha por cima da página um retângulo em cada foco, numerado na ordem do Tab e ligado ao próximo por uma linha com seta, e salva um print da página inteira para desktop e para celular.',
        },
        {
          type: 'code',
          label: 'scripts/a11y-tab-order.mjs',
          code: `for (let order = 1; order <= MAX_STOPS; order++) {
  await page.keyboard.press('Tab');
  const stop = await page.evaluate(describeActiveElement);
  if (!stop) break; // o foco voltou para o <body>: fim da página
  stops.push({ order, ...stop });
}`,
        },
        {
          type: 'figure',
          figure: {
            src: 'image/a11y-tab-order.webp',
            fullSrc: 'image/a11y-tab-order-full.webp',
            width: 1200,
            height: 791,
            alt: 'Topo deste portfólio com cada elemento focável contornado em azul, numerado de 1 a 13 na ordem do Tab e ligado ao próximo por uma linha tracejada com seta.',
            caption:
              'Resultado do script no topo deste portfólio: cada foco numerado na ordem do Tab, do logo (1) ao botão "Entrar em contato" (13). Em vermelho, apareceriam os focos sem indicação visual.',
          },
        },
      ],
    },
    {
      heading: 'O bug que ele encontrou',
      blocks: [
        {
          type: 'p',
          text: 'Na primeira execução neste portfólio, a versão de celular acusou quatro problemas: com o menu fechado, os links Currículo, Projetos, Artigos e Contato continuavam recebendo foco, mesmo escondidos fora da tela. Quem usa teclado ou leitor de tela "entrava" num menu invisível.',
        },
        {
          type: 'p',
          text: 'A correção foi pequena: com o menu fechado, os links ficam com `visibility: hidden`, o que os tira da ordem do Tab e da leitura de tela. Ao abrir o menu, o foco vai para o primeiro link; ao fechar com Esc, volta para o botão.',
        },
      ],
    },
    {
      heading: 'Por que isso vira teste regressivo',
      blocks: [
        {
          type: 'p',
          text: 'O script termina com código de erro quando encontra problemas, então pode rodar no CI e barrar um merge. Os prints ficam como referência: comparando com a versão aprovada, qualquer mudança na ordem de navegação aparece na hora.',
        },
        {
          type: 'p',
          text: 'Com agentes de IA no fluxo, essa checagem fica ainda mais valiosa: o agente roda o script sozinho e só considera a tarefa pronta quando a navegação por teclado está correta.',
        },
      ],
    },
  ],
};

export const PUBLISHED_ARTICLES: PublishedArticle[] = [PLAYWRIGHT_FROM_ZERO, KEYBOARD_AUDIT];

export const UPCOMING_TOPICS: UpcomingTopic[] = [
  {
    index: '03',
    topic: 'Front-end & Arquitetura',
    title: 'Componentes escaláveis e acessíveis com Angular e TypeScript',
    summary: 'Boas práticas de tipagem explícita, standalone components e performance de interface.',
  },
  {
    index: '04',
    topic: 'Cloud AWS',
    title: 'Organizando estudos e soluções práticas com S3, EC2 e Lambda',
    summary: 'Aprendizados da preparação para certificações AWS aplicados a projetos reais.',
  },
  {
    index: '05',
    topic: 'Observabilidade',
    title: 'Monitoramento e diagnóstico de aplicações com Datadog e Splunk',
    summary: 'Como logs estruturados e métricas aceleram a identificação de incidentes em produção.',
  },
];
