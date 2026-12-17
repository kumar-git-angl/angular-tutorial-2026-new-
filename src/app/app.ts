import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Apollo, gql } from 'apollo-angular';
import { catchError, EMPTY, filter, map, Observable } from 'rxjs';
import { HeaderComponent } from './header-component/header-component';
import { FooterComponent } from './footer-component/footer-component';
import { RouterOutlet } from '@angular/router';

interface Item {
  id: number;
  name: string;
  quantity: number;
}
// Define the GraphQL Query
const GET_ITEMS = gql`
  query GetItems {
    getItems {
      id
      name
      quantity
    }
  }
`;

// Adjust 'addItem' and argument types (e.g., Int!, String!) to match your backend schema
const ADD_ITEM = gql`
  mutation AddItem($name: String!, $quantity: Int!) {
    addItem(name: $name, quantity: $quantity) {
      id
      name
      quantity
    }
  }
`;

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly title = signal('graphql-angular-app');
  private readonly apollo = inject(Apollo);
  products$!: Observable<Item[]> | undefined;
  loading = signal(true);
  error = signal<string | null>(null);
  isSubmitting = signal(false);

  // Form fields
  newName = '';
  newQuantity = 1;

  ngOnInit() {
    this.products$ = this.apollo
      .watchQuery<{ getItems: Item[] }>({
        query: GET_ITEMS,
      })
      .valueChanges.pipe(
        filter((result) => !result.partial && !!result.data),
        map((result) => (result.data?.getItems as Item[]) ?? []),
        catchError((err) => {
          this.error.set(err.message || 'failed to fetch data');
          return EMPTY;
        }),
      );
  }

  onAddItem() {
    if (!this.newName.trim()) return;

    this.isSubmitting.set(true);
    this.error.set(null);

    this.apollo
      .mutate({
        mutation: ADD_ITEM,
        variables: {
          name: this.newName.trim(),
          quantity: Number(this.newQuantity),
        },
        // Automatically re-runs GET_ITEMS so the UI updates immediately
        refetchQueries: [{ query: GET_ITEMS }],
      })
      .subscribe({
        next: () => {
          this.newName = '';
          this.newQuantity = 1;
          this.isSubmitting.set(false);
        },
        error: (err) => {
          this.error.set(err.message || 'Failed to add item');
          this.isSubmitting.set(false);
        },
      });
  }
}
