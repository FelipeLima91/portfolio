import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResumoComponent } from './resumo';
import { installIntersectionObserverMock } from '../../testing/intersection-observer.mock';

describe('ResumoComponent', () => {
  let component: ResumoComponent;
  let fixture: ComponentFixture<ResumoComponent>;

  beforeEach(async () => {
    installIntersectionObserverMock();
    await TestBed.configureTestingModule({
      imports: [ResumoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ResumoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the developer role in the hero heading', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('desenvolvedor de software');
  });

  it('should switch to the IA tab when clicked', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const iaTab = compiled.querySelector<HTMLButtonElement>('#tab-ia');
    iaTab?.click();
    fixture.detectChanges();

    expect(component.activeTab()).toBe('ia');
    expect(iaTab?.getAttribute('aria-selected')).toBe('true');
    expect(compiled.querySelector('#panel-ia')?.classList).not.toContain('is-inactive');
    expect(compiled.querySelector('#panel-resumo')?.classList).toContain('is-inactive');
  });

  it('should move between tabs with the arrow keys', () => {
    component.onTabKeydown(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(component.activeTab()).toBe('ia');

    component.onTabKeydown(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(component.activeTab()).toBe('resumo');
  });

  it('should open the IA tab from the hero button', () => {
    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.hero-btn-ia');
    button?.click();
    expect(component.activeTab()).toBe('ia');
  });

  it('should play the hero typing animation only once per page load', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.editor-window')?.classList).not.toContain('intro-done');

    // Recria o componente, como acontece ao abrir um artigo e voltar para a home.
    const second = TestBed.createComponent(ResumoComponent);
    second.detectChanges();
    expect((second.nativeElement as HTMLElement).querySelector('.editor-window')?.classList).toContain('intro-done');
  });
});
