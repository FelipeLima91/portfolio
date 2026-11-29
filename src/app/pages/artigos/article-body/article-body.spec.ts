import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PUBLISHED_ARTICLES } from '../artigos.data';
import { ArticleBodyComponent } from './article-body';

describe('ArticleBodyComponent', () => {
  let fixture: ComponentFixture<ArticleBodyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ArticleBodyComponent] }).compileComponents();
    fixture = TestBed.createComponent(ArticleBodyComponent);
    fixture.componentRef.setInput('article', PUBLISHED_ARTICLES[0]);
    fixture.detectChanges();
  });

  it('copia o comando e mostra "Copiado!"', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.copy-btn');
    button?.click();
    await new Promise((resolve) => setTimeout(resolve)); // espera a cópia (assíncrona) terminar
    fixture.detectChanges();

    expect(writeText).toHaveBeenCalledWith('node -v\nnpm -v');
    expect(button?.textContent).toContain('Copiado!');
  });

  it('avisa o pai quando a pessoa clica para ampliar uma imagem', () => {
    fixture.componentRef.setInput('article', PUBLISHED_ARTICLES[1]);
    fixture.detectChanges();
    let zoomed = '';
    fixture.componentInstance.zoom.subscribe((figure) => (zoomed = figure.fullSrc));
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.figure-zoom')?.click();
    expect(zoomed).toContain('a11y-tab-order-full');
  });
});
