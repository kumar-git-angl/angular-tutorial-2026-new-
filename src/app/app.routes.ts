import { Routes } from '@angular/router';
import { OlympicTableComponent } from './olympic-table-component/olympic-table-component';
import { HomeComponent } from './home-component/home-component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full', // Must be 'full' so it doesn't hijack every route
  },
  {
    path: 'home',
    component: HomeComponent,
    children: [
      {
        path: '',
        redirectTo: 'pagination',
        pathMatch: 'full',
      },
      {
        path: 'pagination',
        component: OlympicTableComponent,
      },
      {
        path: 'mat-pagination',
        loadComponent: () => import('./pagination-mat-component/pagination-mat-component'),
      },
    ],
  },
  {
    path: 'login',
    loadComponent: () => import('./login-component/login-component').then((m) => m.LoginComponent),
  },
  {
    path: 'signup',
    loadComponent: () =>
      import('./register-component/register-component').then((m) => m.RegisterComponent),
  },
];
