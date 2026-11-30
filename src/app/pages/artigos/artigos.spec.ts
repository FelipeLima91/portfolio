import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ArtigosComponent } from './artigos';
import { installIntersectionObserverMock } from '../../testing/intersection-observer.mock';

describe('ArtigosComponent', () => {
  let component: ArtigosComponent;
  let fixture: ComponentFixture<ArtigosComponent>;

  beforeEach(async () => {
    installIntersectionObserverMock();
    await TestBed.configureTestingModule({
      imports: [ArtigosComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ArtigosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should link each published article to its own page', () => {
    const links = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('.article-link'),
    ).map((link) => link.getAttribute('href'));
    expect(links).toEqual(['/artigos/playwright-do-zero', '/artigos/navegacao-teclado-playwright']);
  });

  it('should not show unpublished "Em breve" topics', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).not.toContain('Em breve');
    expect(text).not.toContain('em preparação');
  });
});
