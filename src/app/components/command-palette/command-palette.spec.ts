import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommandPaletteComponent } from './command-palette';
import { CommandPaletteService } from './command-palette.service';

describe('CommandPaletteComponent', () => {
  let fixture: ComponentFixture<CommandPaletteComponent>;
  let component: CommandPaletteComponent;
  let service: CommandPaletteService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CommandPaletteComponent] }).compileComponents();
    fixture = TestBed.createComponent(CommandPaletteComponent);
    component = fixture.componentInstance;
    service = TestBed.inject(CommandPaletteService);
    fixture.detectChanges();
  });

  it('abre com Ctrl+K e fecha com Ctrl+K de novo', () => {
    component.onGlobalKeydown(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    expect(service.isOpen()).toBe(true);
    component.onGlobalKeydown(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    expect(service.isOpen()).toBe(false);
  });

  it('sem busca mostra só Seções e Ações', () => {
    expect(component.groups().map((group) => group.name)).toEqual(['Seções', 'Ações']);
  });

  it('filtra pela busca e navega com as setas', () => {
    component.onInput('mcp');
    expect(component.flatResults().length).toBeGreaterThan(0);
    expect(component.activeIndex()).toBe(0);

    component.onInputKeydown(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    expect(component.activeIndex()).toBe(1 % component.flatResults().length);
  });

  it('mostra mensagem quando nada é encontrado', () => {
    component.onInput('xyzxyz');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nada encontrado');
  });
});
