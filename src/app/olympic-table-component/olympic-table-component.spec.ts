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

  it('should apply filters from the button while a request is loading', () => {
    const applyFilters = vi.spyOn(component, 'applyFilters');
    component.isLoading.set(true);
    component.draftSearch.set('Michael');
    component.draftSport.set('Swimming');
    fixture.detectChanges();

    const applyButton = fixture.nativeElement.querySelector(
      '.btn-primary',
    ) as HTMLButtonElement;

    expect(applyButton.disabled).toBe(false);
    applyButton.click();
    expect(applyFilters).toHaveBeenCalledWith('Michael', 'Swimming');
  });

  it('should use an empty value for All Sports', () => {
    fixture.detectChanges();

    const allSportsOption = fixture.nativeElement.querySelector(
      'option',
    ) as HTMLOptionElement;

    expect(allSportsOption.value).toBe('');
  });
});
