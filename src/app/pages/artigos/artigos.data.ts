/** Imagem do artigo: versão leve na página e versão grande para ampliar. */
export interface ArticleFigure {
  src: string;
  fullSrc: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
}

/** Um trecho do artigo: subtítulo, parágrafos e, opcionalmente, código e imagem. */
export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  code?: string;
  figure?: ArticleFigure;
}

export interface PublishedArticle {
  topic: string;
  title: string;
  summary: string;
  readingTime: string;
  sections: ArticleSection[];
  sourceLink: string;
}

export interface UpcomingTopic {
  index: string;
  topic: string;
  title: string;
  summary: string;
}

export const FEATURED_ARTICLE: PublishedArticle = {
  topic: 'Acessibilidade & Automação',
  title: 'Como valido a navegação por teclado com Playwright',
  summary:
    'Um script que aperta Tab por mim, desenha o foco e a ordem de navegação de cada tela e já encontrou um bug real neste portfólio.',
  readingTime: '4 min de leitura',
  sourceLink: 'https://github.com/FelipeLima91/portfolio/blob/main/scripts/a11y-tab-order.mjs',
  sections: [
    {
      heading: 'O problema',
      paragraphs: [
        'Quem navega só pelo teclado depende de duas coisas: enxergar onde está o foco e percorrer a página numa ordem que faça sentido. Testar isso à mão, tela por tela, é lento, e é fácil esquecer de repetir a cada mudança. Por isso automatizei a checagem com Playwright.',
      ],
    },
    {
      heading: 'O que o script faz',
      paragraphs: [
        'Ele abre a página, aperta Tab elemento por elemento e, a cada parada, anota a posição e o nome acessível do elemento focado. Depois verifica duas regras: se o foco tem indicação visual (outline ou box-shadow) e se o elemento está dentro da tela.',
        'No final, desenha por cima da página um retângulo em cada foco, numerado na ordem do Tab e ligado ao próximo por uma linha com seta, e salva um print da página inteira para desktop e para celular.',
      ],
      code: `for (let order = 1; order <= MAX_STOPS; order++) {
  await page.keyboard.press('Tab');
  const stop = await page.evaluate(describeActiveElement);
  if (!stop) break; // o foco voltou para o <body>: fim da página
  stops.push({ order, ...stop });
}`,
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
    {
      heading: 'O bug que ele encontrou',
      paragraphs: [
        'Na primeira execução neste portfólio, a versão de celular acusou quatro problemas: com o menu fechado, os links Currículo, Projetos, Artigos e Contato continuavam recebendo foco, mesmo escondidos fora da tela. Quem usa teclado ou leitor de tela "entrava" num menu invisível.',
        'A correção foi pequena: com o menu fechado, os links ficam com visibility: hidden, o que os tira da ordem do Tab e da leitura de tela. Ao abrir o menu, o foco vai para o primeiro link; ao fechar com Esc, volta para o botão.',
      ],
    },
    {
      heading: 'Por que isso vira teste regressivo',
      paragraphs: [
        'O script termina com código de erro quando encontra problemas, então pode rodar no CI e barrar um merge. Os prints ficam como referência: comparando com a versão aprovada, qualquer mudança na ordem de navegação aparece na hora.',
        'Com agentes de IA no fluxo, essa checagem fica ainda mais valiosa: o agente roda o script sozinho e só considera a tarefa pronta quando a navegação por teclado está correta.',
      ],
    },
  ],
};

export const UPCOMING_TOPICS: UpcomingTopic[] = [
  {
    index: '02',
    topic: 'Front-end & Arquitetura',
    title: 'Componentes escaláveis e acessíveis com Angular e TypeScript',
    summary: 'Boas práticas de tipagem explícita, standalone components e performance de interface.',
  },
  {
    index: '03',
    topic: 'Cloud AWS',
    title: 'Organizando estudos e soluções práticas com S3, EC2 e Lambda',
    summary: 'Aprendizados da preparação para certificações AWS aplicados a projetos reais.',
  },
  {
    index: '04',
    topic: 'Observabilidade',
    title: 'Monitoramento e diagnóstico de aplicações com Datadog e Splunk',
    summary: 'Como logs estruturados e métricas aceleram a identificação de incidentes em produção.',
  },
];
