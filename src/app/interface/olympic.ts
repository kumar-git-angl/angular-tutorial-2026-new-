export interface OlympicWinner {
  athlete: string;
  age: number | null;
  country: string;
  year: number;
  date: string;
  sport: string;
  gold: number;
  silver: number;
  bronze: number;
  total: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
}

export interface WinnerFilters {
  search: string;
  country: string;
  sport: string;
  year: number | null;
  sortColumn: keyof OlympicWinner | '';
  sortDirection: 'asc' | 'desc';
}
