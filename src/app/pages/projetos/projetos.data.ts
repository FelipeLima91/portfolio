/** Dados dos projetos: usados pelo card de Projetos e pela busca (Ctrl+K). */
export interface Project {
  image: string;
  category: string;
  title: string;
  description: string;
  tags: string[];
  link: string;
  /** Endereço curto exibido na "barra do navegador" do card. */
  displayUrl: string;
  /** Cor de destaque do projeto (brilho, borda e botão no hover). */
  accent: string;
}

/** Gera um id estável para a âncora do card, ex: "FinFlow" -> "projeto-finflow". */
export function projectAnchorId(title: string): string {
  const slug = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `projeto-${slug}`;
}

export const PROJECTS: Project[] = [
  {
    image: 'image/finflow.webp',
    category: 'Finanças & Full-Stack',
    title: 'FinFlow',
    description:
      'Gerenciador financeiro moderno, open-source e minimalista para controle de entradas, saídas e relatórios.',
    tags: ['Next.js', 'TailwindCSS', 'Supabase'],
    link: 'https://finflow-pink.vercel.app',
    displayUrl: 'finflow-pink.vercel.app',
    accent: '#10b981',
  },
  {
    image: 'image/plano-estudo-aws.webp',
    category: 'Cloud & Educação',
    title: 'Plano de Estudo AWS',
    description:
      'Aplicação de acompanhamento de estudos para preparação aos exames AWS Certified Developer Associate e AWS AI Practitioner.',
    tags: ['React', 'Vite', 'AWS'],
    link: 'https://felipelima91.github.io/plan-study-aws/',
    displayUrl: 'felipelima91.github.io/plan-study-aws',
    accent: '#f59e0b',
  },
  {
    image: 'image/a11y-tab-order.webp',
    category: 'Acessibilidade · Automação',
    title: 'Auditoria de teclado com Playwright',
    description:
      'Script que percorre cada tela com Tab, desenha o foco e a ordem de navegação numerada e ligada por linhas, e aponta foco invisível ou fora da tela. Aplicado neste próprio portfólio.',
    tags: ['Playwright', 'Acessibilidade', 'Testes regressivos'],
    link: 'https://github.com/FelipeLima91/portfolio/blob/main/scripts/a11y-tab-order.mjs',
    displayUrl: 'github.com/FelipeLima91/portfolio',
    accent: '#3b82f6',
  },
  {
    image: 'image/assp.webp',
    category: 'Impacto Social · Coletivo & Voluntário',
    title: 'ASSP - Associação dos Surdos de SP',
    description:
      'Contribuição coletiva e voluntária para a plataforma institucional da Associação dos Surdos de São Paulo, promovendo inclusão, cultura surda e direitos da comunidade. Responsável por todo o System Design do front-end.',
    tags: ['Angular', 'Firebase', 'System Design', 'Administração'],
    link: 'https://www.assp.org.br/',
    displayUrl: 'assp.org.br',
    accent: '#ef4444',
  },
];
