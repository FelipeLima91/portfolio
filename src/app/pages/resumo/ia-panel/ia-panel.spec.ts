import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IaPanelComponent } from './ia-panel';

describe('IaPanelComponent', () => {
  let fixture: ComponentFixture<IaPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IaPanelComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IaPanelComponent);
    fixture.detectChanges();
  });

  it('should list the AI tools in the ASCII art', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    for (const tool of ['Claude Code', 'Devin', 'Antigravity', 'MCP']) {
      expect(text).toContain(tool);
    }
  });

  it('should expose each ASCII box to screen readers with a label', () => {
    const blocks = (fixture.nativeElement as HTMLElement).querySelectorAll('[role="img"]');
    blocks.forEach((block) => expect(block.getAttribute('aria-label')).toBeTruthy());
    expect(blocks.length).toBeGreaterThan(0);
  });
});
