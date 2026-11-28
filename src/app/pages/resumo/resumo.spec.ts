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
});
