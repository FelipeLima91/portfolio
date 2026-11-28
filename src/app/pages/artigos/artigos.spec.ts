import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ArtigosComponent } from './artigos';
import { installIntersectionObserverMock } from '../../testing/intersection-observer.mock';

describe('ArtigosComponent', () => {
  let component: ArtigosComponent;
  let fixture: ComponentFixture<ArtigosComponent>;

  beforeEach(async () => {
    installIntersectionObserverMock();
    await TestBed.configureTestingModule({
      imports: [ArtigosComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ArtigosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render each published article collapsed inside a <details>', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const details = compiled.querySelectorAll('details');
    expect(details.length).toBe(2);
    details.forEach((item) => expect(item.open).toBe(false));
    expect(compiled.querySelector('#artigo-playwright-do-zero summary')?.textContent).toContain('Playwright do zero');
  });

  it('should render commands with a copy button and inline code', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const tutorial = compiled.querySelector('#artigo-playwright-do-zero') as HTMLElement;
    expect(tutorial.querySelectorAll('.code-block').length).toBeGreaterThan(3);
    expect(tutorial.querySelectorAll('.prompt-block').length).toBe(4);
    expect(tutorial.querySelector('.copy-btn')?.textContent).toContain('Copiar');
    expect(tutorial.querySelector('p code')?.textContent).toBeTruthy();
  });

  it('should open the article image in a large view and close it', async () => {
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector('#artigo-navegacao-teclado-playwright details')?.setAttribute('open', '');
    compiled.querySelector<HTMLButtonElement>('.figure-zoom')?.click();
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve));
    expect(compiled.querySelector('.lightbox img')?.getAttribute('src')).toContain('a11y-tab-order-full');

    component.closeImage();
    fixture.detectChanges();
    expect(compiled.querySelector('.lightbox img')).toBeNull();
  });
});
