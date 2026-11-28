import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjetosComponent } from './projetos';
import { installIntersectionObserverMock } from '../../testing/intersection-observer.mock';

describe('ProjetosComponent', () => {
  let component: ProjetosComponent;
  let fixture: ComponentFixture<ProjetosComponent>;

  beforeEach(async () => {
    installIntersectionObserverMock();
    await TestBed.configureTestingModule({
      imports: [ProjetosComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjetosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render all project cards including ASSP and the Playwright audit', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const cards = compiled.querySelectorAll('.project-card');
    expect(cards.length).toBe(4);
    expect(compiled.textContent).toContain('ASSP');
    expect(compiled.textContent).toContain('Auditoria de teclado com Playwright');
  });
});
