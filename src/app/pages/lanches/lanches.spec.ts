import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LanchesComponent } from './lanches';

describe('Lanches', () => {
  let component: LanchesComponent;
  let fixture: ComponentFixture<LanchesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LanchesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LanchesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
