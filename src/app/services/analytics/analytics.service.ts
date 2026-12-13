import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { GOOGLE_TAG_ID, isValidMeasurementId } from './analytics.config';
import { AnalyticsEventMap, AnalyticsEventName, WebVitalRating } from './analytics.events';

type GtagCommand = 'js' | 'config' | 'set' | 'event';

interface GtagWindow extends Window {
  dataLayer?: unknown[];
  gtag?: (
    command: GtagCommand,
    targetOrParams: string | Date | Record<string, unknown>,
    params?: Record<string, unknown>,
  ) => void;
}

const GTAG_SCRIPT_ID = 'ga4-gtag-script';
const EXISTING_TAG_SELECTOR =
  'script[src*="googletagmanager.com/gtm.js"], script[src*="googletagmanager.com/gtag/js"]';

/**
 * Serviço central de telemetria com Google Tag / Google Analytics 4 (GA4).
 *
 * Decisões de arquitetura:
 * - Quando o snippet oficial da Google Tag (`gtm.js?id=GTM-...`) já está no
 *   `<head>` do `index.html`, reaproveita a instância sem duplicar o script.
 * - Caso contrário (ex: testes unitários), faz fallback dinâmico só para IDs válidos.
 * - Usa `gtag('set', { debug_mode: true })` em `localhost` para facilitar validação
 *   no DebugView sem precisar do comando deprecado `gtag('config')`.
 */
@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private readonly document = inject(DOCUMENT);

  private initialized = false;
  private webVitalsRegistered = false;
  private activeMeasurementId: string | null = null;

  /** Indica se a Google Tag / GA4 foi inicializada com um ID válido. */
  get isEnabled(): boolean {
    return this.initialized;
  }

  /**
   * Garante a inicialização da camada `dataLayer` / `gtag` e do script da Google Tag.
   * Pode ser chamado uma única vez no bootstrap da aplicação (`App`).
   */
  init(tagId: string = GOOGLE_TAG_ID): boolean {
    if (this.initialized || typeof window === 'undefined') {
      return this.initialized;
    }

    if (!isValidMeasurementId(tagId)) {
      return false;
    }

    const win = window as GtagWindow;
    const isLocalhost =
      win.location.hostname === 'localhost' || win.location.hostname === '127.0.0.1';
    const hasScriptInHtml = Boolean(
      this.document?.getElementById(GTAG_SCRIPT_ID) ||
        this.document?.querySelector(EXISTING_TAG_SELECTOR),
    );

    if (hasScriptInHtml && typeof win.gtag === 'function') {
      if (isLocalhost) {
        win.gtag('set', { debug_mode: true });
      }
      this.initialized = true;
      this.activeMeasurementId = tagId;
      return true;
    }

    win.dataLayer = win.dataLayer ?? [];

    if (typeof win.gtag !== 'function') {
      // O gtag/gtm exige que o objeto `arguments` (e não um Array comum) seja
      // empilhado em `dataLayer` para processar eventos enfileirados antes do load.
      win.gtag = function gtag(): void {
        // eslint-disable-next-line prefer-rest-params
        win.dataLayer?.push(arguments);
      };
    }

    win.gtag('js', new Date());
    if (isLocalhost) {
      win.gtag('set', { debug_mode: true });
    }

    this.injectTagScript(tagId);

    this.initialized = true;
    this.activeMeasurementId = tagId;
    return true;
  }

  /**
   * Dispara um evento tipado para o GA4.
   * Seguro para chamar em qualquer componente: se `gtag` ainda não estiver
   * disponível (ex: ambiente de teste isolado), funciona como no-op sem lançar erro.
   */
  track<K extends AnalyticsEventName>(eventName: K, params: AnalyticsEventMap[K]): void {
    if (typeof window === 'undefined') {
      return;
    }

    const win = window as GtagWindow;
    if (typeof win.gtag !== 'function') {
      return;
    }

    win.gtag('event', eventName, params as Record<string, unknown>);
  }

  /** Registra uma visualização de página manualmente quando necessário. */
  trackPageView(pagePath: string, pageTitle?: string): void {
    if (typeof window === 'undefined') {
      return;
    }

    this.track('page_view', {
      page_path: pagePath,
      page_title: pageTitle ?? this.document?.title ?? '',
      page_location: window.location.href,
    });
  }

  /**
   * Conecta a biblioteca `web-vitals` (Core Web Vitals) ao GA4 com import dinâmico,
   * evitando aumentar o bundle inicial da página.
   */
  registerWebVitals(): void {
    if (this.webVitalsRegistered || typeof window === 'undefined') {
      return;
    }
    this.webVitalsRegistered = true;

    void import('web-vitals')
      .then(({ onCLS, onFCP, onINP, onLCP, onTTFB }) => {
        const report = (metric: {
          name: 'CLS' | 'FCP' | 'INP' | 'LCP' | 'TTFB';
          delta: number;
          rating: WebVitalRating;
          id: string;
        }): void => {
          // O GA4 espera inteiros no parâmetro `value`; CLS é decimal (ex: 0.05),
          // então a recomendação oficial do Google é multiplicar CLS por 1000.
          const value = Math.round(metric.name === 'CLS' ? metric.delta * 1000 : metric.delta);
          this.track('web_vitals', {
            metric_name: metric.name,
            value,
            metric_rating: metric.rating,
            metric_id: metric.id,
            non_interaction: true,
          });
        };

        onCLS(report);
        onFCP(report);
        onINP(report);
        onLCP(report);
        onTTFB(report);
      })
      .catch(() => {
        // Falha silenciosa: métricas de performance nunca devem quebrar a interface.
      });
  }

  /** Retorna o ID ativo (útil em diagnósticos e testes). */
  get measurementId(): string | null {
    return this.activeMeasurementId;
  }

  private injectTagScript(tagId: string): void {
    const head = this.document?.head;
    if (!head || this.document.getElementById(GTAG_SCRIPT_ID)) {
      return;
    }

    const endpoint = /^G-/i.test(tagId) ? 'gtag/js' : 'gtm.js';
    const script = this.document.createElement('script');
    script.id = GTAG_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/${endpoint}?id=${encodeURIComponent(tagId)}`;
    head.appendChild(script);
  }
}
