import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../services/auth-service';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header-component',
  styleUrl: './header-component.css',
  templateUrl: './header-component.html',
})
export class HeaderComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly _user = signal<User | null>(null);
  readonly user = this._user.asReadonly();
  protected isMobileMenuOpen = false;

  ngOnInit(): void {
    if (this.authService.isLoggedIn() && !this.user()) {
      this.authService
        .loadCurrentUser()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          error: () => {
            this.authService.logout();
            this.router.navigate(['/login']);
          },
        });
    }
  }

  protected toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  protected onLogout(): void {
    this.isMobileMenuOpen = false;
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
