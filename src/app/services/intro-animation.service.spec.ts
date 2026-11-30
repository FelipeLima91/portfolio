import { TestBed } from '@angular/core/testing';
import { IntroAnimationService } from './intro-animation.service';

describe('IntroAnimationService', () => {
  it('should remember which intro animations already played', () => {
    const service = TestBed.inject(IntroAnimationService);
    expect(service.hasPlayed('ia')).toBe(false);

    service.markPlayed('ia');

    expect(service.hasPlayed('ia')).toBe(true);
    expect(service.hasPlayed('resumo')).toBe(false);
  });
});
