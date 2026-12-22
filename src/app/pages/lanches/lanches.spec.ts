import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Lanches } from './lanches';

describe('Lanches', () => {
  let component: Lanches;
  let fixture: ComponentFixture<Lanches>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Lanches],
    }).compileComponents();

    fixture = TestBed.createComponent(Lanches);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
