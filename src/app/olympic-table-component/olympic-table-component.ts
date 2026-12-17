import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Olympic } from '../services/olympic';
import { OlympicWinner } from '../interface/olympic';

@Component({
  imports: [CommonModule],
  selector: 'app-olympic-table-component',
  styleUrl: './olympic-table-component.css',
  templateUrl: './olympic-table-component.html',
})
export class OlympicTableComponent implements OnInit {
  private olympicService = inject(Olympic);
  protected readonly Math = Math;

  winners = signal<OlympicWinner[]>([]);
  totalItems = signal(0);
  currentPage = signal(1);
  pageSize = signal(15);
  isLoading = signal(false);
  isDarkMode = signal(false);

  // Draft inputs (bound to UI controls, do NOT trigger API calls)
  draftSearch = signal('');
  draftSport = signal('');

  // Applied filters (only updated on button click)
  appliedSearch = signal('');
  appliedSport = signal('');

  // Sorting state
  sortColumn = signal<keyof OlympicWinner | ''>('');
  sortDirection = signal<'asc' | 'desc'>('asc');

  sports = signal([
    'Swimming',
    'Athletics',
    'Gymnastics',
    'Rowing',
    'Cycling',
    'Football',
    'Tennis',
  ]);

  totalPages = computed(() => {
    const total = this.totalItems();
    return total > 0 ? Math.ceil(total / this.pageSize()) : 1;
  });

  ngOnInit(): void {
    this.loadWinners();
  }

  loadWinners(): void {
    this.isLoading.set(true);
    this.olympicService
      .getWinners(this.currentPage(), this.pageSize(), {
        search: this.appliedSearch(),
        sport: this.appliedSport(),
        country: '',
        year: 0,
        sortColumn: this.sortColumn(),
        sortDirection: this.sortDirection(),
      })
      .subscribe({
        next: (response) => {
          this.winners.set(response.items);
          this.totalItems.set(response.totalCount);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false),
      });
  }

  // On-Click Filter Handlers
  applyFilters(searchValue: string, sportValue: string) {
    this.appliedSearch.set(searchValue);
    this.appliedSport.set(sportValue);
    this.currentPage.set(1);
    this.loadWinners();
  }

  onSportSelect(event: Event): void {
    const selectEl = event.target as HTMLSelectElement;
    this.draftSport.set(selectEl.value);
  }

  resetFilters(): void {
    this.draftSearch.set('');
    this.draftSport.set('');
    this.appliedSearch.set('');
    this.appliedSport.set('');
    this.currentPage.set(1);
    this.loadWinners();
  }

  // Column Sorting Handler
  onSort(column: keyof OlympicWinner): void {
    if (this.sortColumn() === column) {
      if (this.sortDirection() === 'asc') {
        this.sortDirection.set('desc');
      } else {
        // Third click clears sorting
        this.sortColumn.set('');
        this.sortDirection.set('asc');
      }
    } else {
      this.sortColumn.set(column);
      this.sortDirection.set('asc');
    }

    this.currentPage.set(1);
    this.loadWinners();
  }

  toggleDarkMode(): void {
    this.isDarkMode.update((dark) => !dark);
  }

  onPageChange(newPage: number): void {
    const targetPage = Number(newPage);
    if (targetPage >= 1 && targetPage <= this.totalPages() && targetPage !== this.currentPage()) {
      this.currentPage.set(targetPage);
      this.loadWinners();
    }
  }

  onPageSizeChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    const newSize = value === 'all' ? this.totalItems() : Number(value);
    this.pageSize.set(newSize);
    this.currentPage.set(1);
    this.loadWinners();
  }
}
