import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContatoComponent } from './contato';
import { installIntersectionObserverMock } from '../../testing/intersection-observer.mock';

describe('ContatoComponent', () => {
  let component: ContatoComponent;
  let fixture: ComponentFixture<ContatoComponent>;

  beforeEach(async () => {
    installIntersectionObserverMock();
    await TestBed.configureTestingModule({
      imports: [ContatoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ContatoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
