import { TestBed } from '@angular/core/testing';
import { Lanches } from './lanches';

describe('Lanches', () => {
  let service: Lanches;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Lanches);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
