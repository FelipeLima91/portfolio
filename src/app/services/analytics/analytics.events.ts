import { ScrollDepthPercent } from './analytics.config';
import { EditorTabId } from '../editor-tabs.service';
import { ThemeMode } from '../theme.service';

export type NavigationLocation = 'header_logo' | 'header_nav' | 'header_mobile' | 'footer';

export type EditorTabSource =
  | 'tab_click'
  | 'tab_keyboard'
  | 'hero_cta'
  | 'header_nav'
  | 'command_palette';

export type ProjectClickElement = 'cta_button' | 'preview_image';

export type ContactSource = 'contato_section' | 'command_palette';

export type ThemeToggleSource = 'header_button' | 'command_palette';

export type ArticleNavAction = 'breadcrumb_back' | 'not_found_back' | 'previous' | 'next';

export type ArticleBlockCopyType = 'code' | 'prompt';

export type PaletteTrigger = 'header_button' | 'keyboard_shortcut';

export type WebVitalRating = 'good' | 'needs-improvement' | 'poor';

/**
 * Catálogo tipado de todos os eventos GA4 do portfólio.
 *
 * Por que tipar cada evento em um mapa?
 * No GA4, nomes de eventos e parâmetros seguem `snake_case` e qualquer erro de
 * digitação cria métricas fragmentadas no painel. Com `AnalyticsEventMap`, o
 * TypeScript garante em tempo de compilação que só eventos válidos — com os
 * parâmetros corretos — sejam disparados.
 */
export interface AnalyticsEventMap {
  /** Evento padrão do GA4: visualização de rota na SPA. */
  page_view: {
    page_path: string;
    page_title: string;
    page_location: string;
  };

  /** Seção principal da home vista pelo visitante (1x por seção por carregamento). */
  section_view: {
    section_id: string;
  };

  /** Profundidade de rolagem alcançada na página atual (25%, 50%, 75%, 90%). */
  scroll_depth: {
    percent_scrolled: ScrollDepthPercent;
    page_path: string;
  };

  /** Cliques na navegação superior, menu mobile e rodapé. */
  navigation_click: {
    target: string;
    location: NavigationLocation;
    action?: 'open' | 'close';
  };

  /** Cliques nos botões principais (CTAs) do hero/editor. */
  hero_cta_click: {
    cta_name: 'explorar_projetos' | 'minha_stack_ia' | 'curriculo_stack' | 'entrar_em_contato';
    target_section: string;
  };

  /** Alternância entre as abas do editor (felipe-lima.ts e ia-stack.md). */
  editor_tab_switch: {
    tab_id: EditorTabId;
    source: EditorTabSource;
  };

  /** Clique no botão "Visualizar CV Completo" (ótimo para marcar como Evento-Chave no GA4). */
  cv_view_click: {
    link_url: string;
    location: 'curriculo';
  };

  /** Clique em um card de projeto (botão "Ver projeto" ou imagem de prévia). */
  project_click: {
    project_title: string;
    project_category: string;
    link_url: string;
    position: number;
    element: ProjectClickElement;
  };

  /** Clique para abrir um artigo a partir da lista na home. */
  article_card_click: {
    article_id: string;
    article_title: string;
    article_topic: string;
    source: 'artigos_list';
  };

  /** Visualização da página completa de um artigo (/artigos/:id). */
  article_view: {
    article_id: string;
    article_title: string;
    article_topic: string;
    reading_time: string;
  };

  /** Cliques de navegação interna da página de artigo (voltar, anterior, próximo). */
  article_nav_click: {
    action: ArticleNavAction;
    current_article_id?: string;
    target_article_id?: string;
  };

  /** Clique no botão "Copiar" de um bloco de código ou prompt de IA no artigo. */
  article_code_copy: {
    article_id: string;
    block_type: ArticleBlockCopyType;
    block_label: string;
  };

  /** Abertura da imagem ampliada (lightbox) dentro de um artigo. */
  article_image_zoom: {
    article_id: string;
    image_src: string;
    image_alt: string;
  };

  /** Clique em "Abrir em nova aba" dentro do lightbox da imagem do artigo. */
  article_image_open_tab: {
    article_id: string;
    image_src: string;
  };

  /** Clique no link de código-fonte / referência ao final de um artigo. */
  article_source_click: {
    article_id: string;
    link_url: string;
    link_label: string;
  };

  /** Clique no botão "Copiar e-mail" (na seção Contato ou na paleta Ctrl+K). */
  contact_email_copy: {
    source: ContactSource;
  };

  /** Clique nos links sociais/contato (GitHub, LinkedIn, WhatsApp, E-mail). */
  social_link_click: {
    network: string;
    link_url: string;
    source: ContactSource;
  };

  /** Abertura da paleta de comandos (botão Buscar ou atalho Ctrl+K / ⌘K / /). */
  command_palette_open: {
    trigger: PaletteTrigger;
  };

  /** Evento padrão do GA4: termo pesquisado na paleta de comandos. */
  search: {
    search_term: string;
    results_count: number;
  };

  /** Execução de um item selecionado na paleta de comandos. */
  command_palette_select: {
    command_id: string;
    command_group: string;
    command_label: string;
    has_query: boolean;
  };

  /** Troca entre modo claro e escuro. */
  theme_toggle: {
    theme: ThemeMode;
    source: ThemeToggleSource;
  };

  /** Métricas reais de performance (Core Web Vitals) coletadas no navegador. */
  web_vitals: {
    metric_name: 'CLS' | 'FCP' | 'INP' | 'LCP' | 'TTFB';
    value: number;
    metric_rating: WebVitalRating;
    metric_id: string;
    non_interaction: true;
  };
}

export type AnalyticsEventName = keyof AnalyticsEventMap;
