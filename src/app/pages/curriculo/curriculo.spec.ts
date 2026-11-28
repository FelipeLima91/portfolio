import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CurriculoComponent } from './curriculo';
import { installIntersectionObserverMock } from '../../testing/intersection-observer.mock';

describe('CurriculoComponent', () => {
  let component: CurriculoComponent;
  let fixture: ComponentFixture<CurriculoComponent>;

  beforeEach(async () => {
    installIntersectionObserverMock();
    await TestBed.configureTestingModule({
      imports: [CurriculoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CurriculoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should list the AI skills group', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('IA & Automação');
    expect(text).toContain('Claude Code');
    expect(text).toContain('MCP');
  });
});
