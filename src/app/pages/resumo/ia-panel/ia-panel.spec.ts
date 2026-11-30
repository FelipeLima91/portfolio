import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IaPanelComponent } from './ia-panel';
import { IntroAnimationService } from '../../../services/intro-animation.service';
import { BOOT_COMMAND } from './terminal-boot';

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
    for (const tool of ['Claude Code', 'GitHub Copilot', 'Devin', 'Antigravity', 'MCP', 'Spec-Driven Development', 'Harness', 'System Design', 'ASSP', 'Regressão visual', 'ordem do Tab']) {
      expect(text).toContain(tool);
    }
  });

  it('should expose each ASCII box to screen readers with a label', () => {
    const blocks = (fixture.nativeElement as HTMLElement).querySelectorAll('[role="img"]');
    blocks.forEach((block) => expect(block.getAttribute('aria-label')).toBeTruthy());
    expect(blocks.length).toBeGreaterThan(0);
  });

  it('should render the Claude Code CLI style wordmarks', () => {
    const labels = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.wordmark-art'),
    ).map((el) => el.getAttribute('aria-label'));
    expect(labels).toEqual(['CLAUDE CODE', 'COPILOT', 'DEVIN', 'ANTIGRAVITY']);
  });

  describe('terminal intro', () => {
    afterEach(() => vi.useRealTimers());

    it('should wait for the tab to be opened before starting', () => {
      expect(fixture.componentInstance.phase()).toBe('idle');
      expect((fixture.nativeElement as HTMLElement).querySelector('.ia-panel')?.classList).toContain('is-booting');
    });

    it('should type the command, show the install log and then reveal the content', async () => {
      vi.useFakeTimers();
      fixture.componentRef.setInput('active', true);
      fixture.detectChanges();

      const element = fixture.nativeElement as HTMLElement;
      expect(element.querySelector('.terminal-boot')).toBeTruthy();

      await vi.advanceTimersByTimeAsync(1200);
      fixture.detectChanges();
      expect(element.querySelector('.terminal-boot')?.textContent).toContain(BOOT_COMMAND);

      await vi.advanceTimersByTimeAsync(3000);
      fixture.detectChanges();
      expect(fixture.componentInstance.phase()).toBe('done');
      expect(element.querySelector('.terminal-boot')).toBeNull();
      expect(element.querySelector('.ia-panel')?.classList).not.toContain('is-booting');
    });

    it('should not play again once it already played in this visit', () => {
      TestBed.inject(IntroAnimationService).markPlayed('ia');
      const second = TestBed.createComponent(IaPanelComponent);
      second.componentRef.setInput('active', true);
      second.detectChanges();

      expect(second.componentInstance.phase()).toBe('done');
      expect((second.nativeElement as HTMLElement).querySelector('.terminal-boot')).toBeNull();
    });
  });
});
