import { TestBed } from '@angular/core/testing';
import { Olympic } from './olympic';

describe('Olympic', () => {
  let service: Olympic;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Olympic);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
