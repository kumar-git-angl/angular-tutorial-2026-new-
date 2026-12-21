import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { shareReplay } from 'rxjs/internal/operators/shareReplay';
import { OlympicWinner, PaginatedResponse, WinnerFilters } from '../interface/olympic';
import { delay, map, Observable } from 'rxjs';

@Service()
export class Olympic {
  private http = inject(HttpClient);
  private apiUrl = '/olympic-winners.json';
  private allData$ = this.http.get<OlympicWinner[]>(this.apiUrl).pipe(shareReplay(1));

  getWinners(
    page: number,
    pageSize: number,
    filters: WinnerFilters,
  ): Observable<PaginatedResponse<OlympicWinner>> {
    return this.allData$.pipe(
      delay(500),
      map((allRecords) => {
        const term = filters.search.trim().toLowerCase();
        const sport = filters.sport.trim().toLowerCase();
        let filteredRecords = allRecords.filter((record) => {
          const matchesSearch =
            !term ||
            record.athlete.toLowerCase().includes(term) ||
            record.country.toLowerCase().includes(term) ||
            record.sport.toLowerCase().includes(term);
          const matchesSport = !sport || record.sport.toLowerCase() === sport;

          return matchesSearch && matchesSport;
        });
        // 2. Sort
        if (filters.sortColumn) {
          const col = filters.sortColumn;
          const dir = filters.sortDirection === 'asc' ? 1 : -1;

          filteredRecords = [...filteredRecords].sort((a, b) => {
            const valA = a[col] ?? '';
            const valB = b[col] ?? '';

            if (typeof valA === 'number' && typeof valB === 'number') {
              return (valA - valB) * dir;
            }
            return String(valA).localeCompare(String(valB)) * dir;
          });
        }
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const items = filteredRecords.slice(startIndex, endIndex);
        return {
          items,
          totalCount: filteredRecords.length,
        };
      }),
    );
  }

  getWinnersWithoutFilters(
    page: number,
    pageSize: number,
  ): Observable<PaginatedResponse<OlympicWinner>> {
    return this.allData$.pipe(
      delay(500),
      map((allRecords) => {
        const term = '';
        const filteredRecords = allRecords.filter((record) => {
          return (
            record.athlete.toLowerCase().includes(term) ||
            record.country.toLowerCase().includes(term) ||
            record.sport.toLowerCase().includes(term)
          );
        });
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const items = filteredRecords.slice(startIndex, endIndex);
        return {
          items,
          totalCount: filteredRecords.length,
        };
      }),
    );
  }
}
