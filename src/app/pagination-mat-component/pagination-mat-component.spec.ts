import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaginationMatComponent } from './pagination-mat-component';

describe('PaginationMatComponent', () => {
  let component: PaginationMatComponent;
  let fixture: ComponentFixture<PaginationMatComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginationMatComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PaginationMatComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
