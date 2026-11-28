import { TestBed } from '@angular/core/testing';
import { EditorTabsService } from './editor-tabs.service';

describe('EditorTabsService', () => {
  it('should start on the resumo tab and switch tabs', () => {
    const service = TestBed.inject(EditorTabsService);
    expect(service.activeTab()).toBe('resumo');

    service.select('ia');
    expect(service.activeTab()).toBe('ia');
  });
});
