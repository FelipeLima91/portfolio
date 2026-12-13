import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { GA_MEASUREMENT_ID, isValidMeasurementId } from './analytics.config';
import { AnalyticsEventMap, AnalyticsEventName, WebVitalRating } from './analytics.events';

type GtagCommand = 'js' | 'config' | 'event';

interface GtagWindow extends Window {
  dataLayer?: unknown[];
  gtag?: (command: GtagCommand, targetOrName: string | Date, params?: Record<string, unknown>) => void;
}

const GTAG_SCRIPT_ID = 'ga4-gtag-script';

/**
 * Serviço central de telemetria com Google Analytics 4 (GA4).
 *
 * Decisões de arquitetura:
 * - Carrega o `gtag.js` dinamicamente apenas quando existe um ID válido (`G-...`),
 *   evitando chamadas quebradas em testes unitários ou antes de configurar a conta.
 * - Desativa `send_page_view` automático no `gtag('config')` para controlar os
 *   `page_view` via Angular Router (essencial em SPAs para registrar cada rota).
 * - Ativa `debug_mode` automaticamente em `localhost` para facilitar a validação
 *   no DebugView do GA4 sem misturar dados locais aos relatórios de produção.
 */
@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private readonly document = inject(DOCUMENT);

  private initialized = false;
  private webVitalsRegistered = false;
  private activeMeasurementId: string | null = null;

  /** Indica se o GA4 foi inicializado com um ID válido. */
  get isEnabled(): boolean {
    return this.initialized;
  }

  /**
   * Inicializa a camada `dataLayer` / `gtag` e injeta o script oficial do GA4.
   * Pode ser chamado uma única vez no bootstrap da aplicação (`App`).
   */
  init(measurementId: string = GA_MEASUREMENT_ID): boolean {
    if (this.initialized || typeof window === 'undefined') {
      return this.initialized;
    }

    if (!isValidMeasurementId(measurementId)) {
      return false;
    }

    const win = window as GtagWindow;
    const alreadyLoadedInHtml =
      Boolean(this.document?.getElementById(GTAG_SCRIPT_ID)) && typeof win.gtag === 'function';

    if (alreadyLoadedInHtml) {
      this.initialized = true;
      this.activeMeasurementId = measurementId;
      return true;
    }

    win.dataLayer = win.dataLayer ?? [];

    if (typeof win.gtag !== 'function') {
      // O gtag.js exige que o objeto `arguments` (e não um Array comum) seja
      // empilhado em `dataLayer` para processar eventos enfileirados antes do load.
      win.gtag = function gtag(): void {
        // eslint-disable-next-line prefer-rest-params
        win.dataLayer?.push(arguments);
      };
    }

    const isLocalhost =
      win.location.hostname === 'localhost' || win.location.hostname === '127.0.0.1';

    win.gtag('js', new Date());
    win.gtag('config', measurementId, {
      send_page_view: false,
      ...(isLocalhost ? { debug_mode: true } : {}),
    });

    this.injectGtagScript(measurementId);

    this.initialized = true;
    this.activeMeasurementId = measurementId;
    return true;
  }

  /**
   * Dispara um evento tipado para o GA4.
   * Seguro para chamar em qualquer componente: se o GA4 ainda não estiver
   * configurado (ou em ambiente de teste), funciona como no-op sem lançar erro.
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

  /** Registra uma visualização de página na navegação SPA do Angular Router. */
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

  private injectGtagScript(measurementId: string): void {
    const head = this.document?.head;
    if (!head || this.document.getElementById(GTAG_SCRIPT_ID)) {
      return;
    }

    const script = this.document.createElement('script');
    script.id = GTAG_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    head.appendChild(script);
  }
}
