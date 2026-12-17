import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  signal,
  viewChild,
  ViewChild,
} from '@angular/core';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { OlympicWinner } from '../interface/olympic';
import { httpResource } from '@angular/common/http';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  imports: [
    CommonModule,
    MatPaginatorModule,
    MatTableModule,
    MatProgressBarModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  selector: 'app-pagination-mat-component',
  styleUrl: './pagination-mat-component.css',
  templateUrl: './pagination-mat-component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class PaginationMatComponent {
  readonly displayedColumns = [
    'athlete',
    'age',
    'country',
    'year',
    'date',
    'sport',
    'gold',
    'silver',
    'bronze',
    'total',
  ];

  //signal based query replaces @ViewChild
  readonly paginator = viewChild(MatPaginator);
  readonly sort = viewChild(MatSort);
  readonly filterText = signal('');

  // Declarative HTTP fetching with built-in loading/error signals
  readonly winnersResource$ = httpResource<OlympicWinner[]>(() => '/olympic-winners.json', {
    defaultValue: [],
  });

  // Keep a single stable MatTableDataSource instance
  readonly dataSource = new MatTableDataSource<OlympicWinner>([]);

  constructor() {
    // Reactively sync data and paginator once both are ready
    effect(() => {
      const paginatorInstance = this.paginator();
      const sortInstance = this.sort();
      const data = this.winnersResource$.value();
      if (paginatorInstance && this.dataSource.paginator !== paginatorInstance) {
        this.dataSource.paginator = paginatorInstance;
      }
      if (sortInstance && this.dataSource.sort !== sortInstance) {
        this.dataSource.sort = sortInstance;
      }
      this.dataSource.data = data;
    });
  }

  applyFilter(value: string): void {
    this.filterText.set(value);
    this.dataSource.filter = value.trim().toLowerCase();

    // Reset paginator to the first page whenever the filter changes
    this.dataSource.paginator?.firstPage();
  }
}
