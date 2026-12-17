import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlympicTableComponent } from './olympic-table-component';

describe('OlympicTableComponent', () => {
  let component: OlympicTableComponent;
  let fixture: ComponentFixture<OlympicTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlympicTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OlympicTableComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
