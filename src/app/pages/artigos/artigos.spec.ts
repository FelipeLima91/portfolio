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

  it('should render the published article collapsed inside a <details>', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const details = compiled.querySelector('details');
    expect(details?.open).toBe(false);
    expect(compiled.querySelector('summary')?.textContent).toContain('Playwright');
  });

  it('should open the article image in a large view and close it', async () => {
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector('details')?.setAttribute('open', '');
    compiled.querySelector<HTMLButtonElement>('.figure-zoom')?.click();
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve));
    expect(compiled.querySelector('.lightbox img')?.getAttribute('src')).toContain('a11y-tab-order-full');

    component.closeImage();
    fixture.detectChanges();
    expect(compiled.querySelector('.lightbox img')).toBeNull();
  });
});
