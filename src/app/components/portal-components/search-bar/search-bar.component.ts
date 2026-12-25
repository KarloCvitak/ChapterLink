import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { SearchService } from '../../../services/portal-services/search.service';
import { Subject } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { animate, style, transition, trigger } from '@angular/animations';
import { GoogleBooksVolume } from '../../../models/models';

@Component({
  selector: 'app-search-bar',
  standalone: false,
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.css'],
  animations: [
    trigger('dropdownAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-8px)' }),
        animate('200ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
      transition(':leave', [
        animate('200ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 0, transform: 'translateY(-8px)' })),
      ]),
    ]),
  ],
})
export class SearchBarComponent implements OnDestroy {
  query = '';
  isFocused = false;
  books: GoogleBooksVolume[] = [];
  users: any[] = [];
  lists: any[] = [];
  dropdownVisible = false;

  private readonly destroy$ = new Subject<void>();
  private readonly searchTerms$ = new Subject<string>();

  constructor(private searchService: SearchService, private router: Router) {
    this.searchTerms$
      .pipe(debounceTime(300), takeUntil(this.destroy$))
      .subscribe((q) => this.performSearch(q));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch(): void {
    if (this.query.length > 3) {
      this.searchTerms$.next(this.query);
    } else {
      this.dropdownVisible = false;
    }
  }

  performSearch(query: string): void {
    // Book search (skipped if query contains underscore — user ID pattern)
    if (!query.includes('_')) {
      this.searchService.searchBooks(query).subscribe({
        next: (res) => { this.books = res?.items ?? []; },
        error: () => { this.books = []; },
      });
    }

    this.searchService.searchUsers(query).subscribe({
      next: (res) => { this.users = Array.isArray(res?.users) ? res.users : []; },
      error: () => { this.users = []; },
    });

    this.searchService.searchLists(query).subscribe({
      next: (res) => { this.lists = Array.isArray(res?.lists) ? res.lists : []; },
      error: () => { this.lists = []; },
    });

    this.dropdownVisible = true;
  }

  onEnter(): void {
    if (this.query.length > 2) {
      this.router.navigate(['/search'], { queryParams: { q: this.query } });
    }
  }

  onSelectItem(item: any): void {
    if (item.list_id) {
      this.router.navigate(['/custom-lists', item.list_id]);
    } else if (item.username) {
      this.router.navigate(['/profile', item.user_id]);
    } else if (item.id) {
      this.router.navigate(['/book', item.id]);
    }
    this.dropdownVisible = false;
  }

  handleBlur(): void {
    // Small delay to allow click events on results to fire first
    setTimeout(() => {
      this.dropdownVisible = false;
      this.isFocused = false;
    }, 200);
  }
}
