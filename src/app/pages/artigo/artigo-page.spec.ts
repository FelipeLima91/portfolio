import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { installIntersectionObserverMock } from '../../testing/intersection-observer.mock';

describe('ArticlePageComponent', () => {
  beforeEach(() => {
    installIntersectionObserverMock();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  it('mostra o artigo da URL, com título e corpo', async () => {
    const harness = await RouterTestingHarness.create('/artigos/playwright-do-zero');
    const page = harness.routeNativeElement as HTMLElement;

    expect(page.querySelector('h1')?.textContent).toContain('Playwright do zero');
    expect(page.querySelectorAll('.code-block').length).toBeGreaterThan(3);
    expect(TestBed.inject(Title).getTitle()).toContain('Playwright do zero');
  });

  it('liga para o próximo artigo', async () => {
    const harness = await RouterTestingHarness.create('/artigos/playwright-do-zero');
    const next = (harness.routeNativeElement as HTMLElement).querySelector('.pager-next');
    expect(next?.getAttribute('href')).toBe('/artigos/navegacao-teclado-playwright');
  });

  it('mostra "Artigo não encontrado" para um endereço que não existe', async () => {
    const harness = await RouterTestingHarness.create('/artigos/nao-existe');
    expect((harness.routeNativeElement as HTMLElement).querySelector('h1')?.textContent).toContain(
      'Artigo não encontrado',
    );
  });

  it('abre e fecha a imagem ampliada', async () => {
    const harness = await RouterTestingHarness.create('/artigos/navegacao-teclado-playwright');
    const page = harness.routeNativeElement as HTMLElement;

    page.querySelector<HTMLButtonElement>('.figure-zoom')?.click();
    harness.detectChanges();
    await new Promise((resolve) => setTimeout(resolve));
    expect(page.querySelector('.lightbox img')?.getAttribute('src')).toContain('a11y-tab-order-full');

    page.querySelector<HTMLButtonElement>('.lightbox-close')?.click();
    harness.detectChanges();
    expect(page.querySelector('.lightbox img')).toBeNull();
  });
});
