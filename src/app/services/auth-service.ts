import { Injectable, inject, signal } from '@angular/core';
import { Apollo, gql } from 'apollo-angular';
import { catchError, EMPTY, tap } from 'rxjs';

export type User = AuthResponse['user'];

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    username: string;
    email: string;
  };
}

const LOGIN_MUTATION = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        id
        username
        email
      }
    }
  }
`;

const REGISTER_MUTATION = gql`
  mutation Register($username: String!, $email: String!, $password: String!) {
    register(username: $username, email: $email, password: $password) {
      token
      user {
        id
        username
        email
      }
    }
  }
`;

const ME_QUERY = gql`
  query Me {
    me {
      id
      username
      email
    }
  }
`;

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apollo = inject(Apollo);
  private readonly TOKEN_KEY = 'auth_token';

  readonly _user = signal<User | null>(null);
  readonly currentUser = this._user.asReadonly();

  constructor() {
    if (this.isLoggedIn()) {
      this.loadCurrentUser().subscribe();
    }
  }

  login(email: string, password: string) {
    return this.apollo
      .mutate<{ login: AuthResponse }>({
        mutation: LOGIN_MUTATION,
        variables: { email, password },
      })
      .pipe(tap((res) => this.handleAuthSuccess(res.data?.login)));
  }

  register(username: string, email: string, password: string) {
    return this.apollo
      .mutate<{ register: AuthResponse }>({
        mutation: REGISTER_MUTATION,
        variables: { username, email, password },
      })
      .pipe(tap((res) => this.handleAuthSuccess(res.data?.register)));
  }

  loadCurrentUser() {
    return this.apollo
      .query<{ me: User }>({
        query: ME_QUERY,
        fetchPolicy: 'network-only',
      })
      .pipe(
        tap((res) => {
          this._user.set(this.toUser(res.data?.me));
        }),
        catchError(() => {
          // Token is likely expired or invalid; clean up state
          this.logout();
          return EMPTY;
        }),
      );
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem(this.TOKEN_KEY);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this._user.set(null);
    this.apollo.client.clearStore();
  }

  private handleAuthSuccess(auth: AuthResponse | undefined): void {
    if (!auth) return;
    if (auth.token) {
      localStorage.setItem(this.TOKEN_KEY, auth.token);
    }
    this._user.set(auth.user);
  }

  private toUser(
    me: { id?: string; username?: string; email?: string } | null | undefined,
  ): User | null {
    return typeof me?.id === 'string' &&
      typeof me?.username === 'string' &&
      typeof me?.email === 'string'
      ? { id: me.id, username: me.username, email: me.email }
      : null;
  }
}
