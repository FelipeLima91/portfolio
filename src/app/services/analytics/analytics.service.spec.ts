import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { App } from '../../app';
import { routes } from '../../app.routes';
import { ContatoComponent } from '../../pages/contato/contato';
import { CurriculoComponent } from '../../pages/curriculo/curriculo';
import { ProjetosComponent } from '../../pages/projetos/projetos';
import { ResumoComponent } from '../../pages/resumo/resumo';
import { installIntersectionObserverMock } from '../../testing/intersection-observer.mock';
import { isValidMeasurementId } from './analytics.config';
import { AnalyticsService } from './analytics.service';

interface TestGtagWindow extends Window {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
}

describe('AnalyticsService', () => {
  const win = window as TestGtagWindow;

  beforeEach(() => {
    installIntersectionObserverMock();
    delete win.gtag;
    delete win.dataLayer;
    document.getElementById('ga4-gtag-script')?.remove();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    delete win.gtag;
    delete win.dataLayer;
    document.getElementById('ga4-gtag-script')?.remove();
  });

  describe('isValidMeasurementId', () => {
    it('rejects empty, placeholder, and malformed IDs', () => {
      expect(isValidMeasurementId('')).toBe(false);
      expect(isValidMeasurementId('G-XXXXXXXXXX')).toBe(false);
      expect(isValidMeasurementId('GTM-XXXXXXXX')).toBe(false);
      expect(isValidMeasurementId('UA-123456-1')).toBe(false);
      expect(isValidMeasurementId('G-123')).toBe(false);
    });

    it('accepts valid GA4 and unified Google Tag IDs', () => {
      expect(isValidMeasurementId('G-AB12CD34EF')).toBe(true);
      expect(isValidMeasurementId('GTM-NCRCD5VX')).toBe(true);
      expect(isValidMeasurementId('GT-AB12CD34')).toBe(true);
    });
  });

  it('does not initialize or inject script when measurement ID is placeholder', () => {
    const service = TestBed.inject(AnalyticsService);

    expect(service.init('G-XXXXXXXXXX')).toBe(false);
    expect(service.isEnabled).toBe(false);
    expect(document.getElementById('ga4-gtag-script')).toBeNull();
  });

  it('initializes dataLayer, gtag, and injects gtm.js once for a valid GTM tag ID', () => {
    const service = TestBed.inject(AnalyticsService);

    expect(service.init('GTM-TEST1234')).toBe(true);
    expect(service.isEnabled).toBe(true);
    expect(service.measurementId).toBe('GTM-TEST1234');
    expect(typeof win.gtag).toBe('function');
    expect(Array.isArray(win.dataLayer)).toBe(true);
    expect(win.dataLayer?.length).toBeGreaterThanOrEqual(1);

    const script = document.getElementById('ga4-gtag-script') as HTMLScriptElement | null;
    expect(script).not.toBeNull();
    expect(script?.src).toContain('https://www.googletagmanager.com/gtm.js?id=GTM-TEST1234');

    // Chamar init() novamente não deve duplicar o script
    expect(service.init('G-OTHER99999')).toBe(true);
    expect(document.querySelectorAll('#ga4-gtag-script').length).toBe(1);
  });

  it('reuses preloaded Google tag script from index.html without duplicating it', () => {
    const existingScript = document.createElement('script');
    existingScript.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-NCRCD5VX';
    document.head.appendChild(existingScript);
    win.gtag = vi.fn();

    const service = TestBed.inject(AnalyticsService);
    expect(service.init('GTM-NCRCD5VX')).toBe(true);
    expect(document.getElementById('ga4-gtag-script')).toBeNull();

    existingScript.remove();
  });

  it('tracks typed events and page views through window.gtag', () => {
    const gtagSpy = vi.fn();
    win.gtag = gtagSpy;
    const service = TestBed.inject(AnalyticsService);

    service.track('cv_view_click', {
      link_url: 'https://example.com/cv.pdf',
      location: 'curriculo',
    });

    expect(gtagSpy).toHaveBeenCalledWith('event', 'cv_view_click', {
      link_url: 'https://example.com/cv.pdf',
      location: 'curriculo',
    });

    service.trackPageView('/artigos/playwright-do-zero', 'Playwright do zero');
    expect(gtagSpy).toHaveBeenCalledWith(
      'event',
      'page_view',
      expect.objectContaining({
        page_path: '/artigos/playwright-do-zero',
        page_title: 'Playwright do zero',
      }),
    );
  });

  it('safely no-ops when gtag is unavailable', () => {
    const service = TestBed.inject(AnalyticsService);
    expect(() =>
      service.track('theme_toggle', { theme: 'dark', source: 'header_button' }),
    ).not.toThrow();
  });
});

describe('GA4 click instrumentation across components', () => {
  beforeEach(async () => {
    installIntersectionObserverMock();
    await TestBed.configureTestingModule({
      imports: [App, ResumoComponent, CurriculoComponent, ProjetosComponent, ContatoComponent],
      providers: [provideNoopAnimations(), provideRouter(routes)],
    }).compileComponents();
  });

  it('tracks CV click in CurriculoComponent', () => {
    const analytics = TestBed.inject(AnalyticsService);
    const trackSpy = vi.spyOn(analytics, 'track');

    const fixture = TestBed.createComponent(CurriculoComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const cvLink = host.querySelector<HTMLAnchorElement>('.cv-btn');
    cvLink?.addEventListener('click', (e) => e.preventDefault());
    cvLink?.click();

    expect(trackSpy).toHaveBeenCalledWith('cv_view_click', {
      link_url: fixture.componentInstance.cvUrl,
      location: 'curriculo',
    });
  });

  it('tracks project CTA and preview image clicks in ProjetosComponent', () => {
    const analytics = TestBed.inject(AnalyticsService);
    const trackSpy = vi.spyOn(analytics, 'track');

    const fixture = TestBed.createComponent(ProjetosComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const cta = host.querySelector<HTMLAnchorElement>('.card-cta');
    const preview = host.querySelector<HTMLAnchorElement>('.card-media');
    cta?.addEventListener('click', (e) => e.preventDefault());
    preview?.addEventListener('click', (e) => e.preventDefault());

    cta?.click();
    preview?.click();

    const firstProject = fixture.componentInstance.projects[0];
    expect(trackSpy).toHaveBeenCalledWith('project_click', {
      project_title: firstProject.title,
      project_category: firstProject.category,
      link_url: firstProject.link,
      position: 1,
      element: 'cta_button',
    });
    expect(trackSpy).toHaveBeenCalledWith('project_click', {
      project_title: firstProject.title,
      project_category: firstProject.category,
      link_url: firstProject.link,
      position: 1,
      element: 'preview_image',
    });
  });

  it('tracks social link clicks in ContatoComponent', () => {
    const analytics = TestBed.inject(AnalyticsService);
    const trackSpy = vi.spyOn(analytics, 'track');

    const fixture = TestBed.createComponent(ContatoComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const firstCard = host.querySelector<HTMLAnchorElement>('.social-card');
    firstCard?.addEventListener('click', (e) => e.preventDefault());
    firstCard?.click();

    const firstSocial = fixture.componentInstance.socialLinks[0];
    expect(trackSpy).toHaveBeenCalledWith('social_link_click', {
      network: firstSocial.name,
      link_url: firstSocial.url,
      source: 'contato_section',
    });
  });

  it('tracks hero CTA and editor tab switch in ResumoComponent', () => {
    const analytics = TestBed.inject(AnalyticsService);
    const trackSpy = vi.spyOn(analytics, 'track');

    const fixture = TestBed.createComponent(ResumoComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const iaBtn = host.querySelector<HTMLButtonElement>('.hero-btn-ia');
    iaBtn?.click();

    expect(trackSpy).toHaveBeenCalledWith('hero_cta_click', {
      cta_name: 'minha_stack_ia',
      target_section: 'ia_tab',
    });
    expect(trackSpy).toHaveBeenCalledWith('editor_tab_switch', {
      tab_id: 'ia',
      source: 'hero_cta',
    });
  });

  it('tracks navigation and theme toggle clicks in App', () => {
    const analytics = TestBed.inject(AnalyticsService);
    const trackSpy = vi.spyOn(analytics, 'track');

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const themeBtn = host.querySelector<HTMLButtonElement>('.theme-toggle');
    themeBtn?.click();

    expect(trackSpy).toHaveBeenCalledWith(
      'theme_toggle',
      expect.objectContaining({ source: 'header_button' }),
    );

    const searchBtn = host.querySelector<HTMLButtonElement>('.search-trigger');
    searchBtn?.click();

    expect(trackSpy).toHaveBeenCalledWith('command_palette_open', {
      trigger: 'header_button',
    });
  });
});
