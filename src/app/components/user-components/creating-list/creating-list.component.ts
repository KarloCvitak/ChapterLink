import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, forkJoin } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { SearchService } from '../../../services/portal-services/search.service';
import { BookService } from '../../../services/portal-services/book.service';
import { CustomListsService } from '../../../services/portal-services/custom-lists.service';
import { UserService } from '../../../services/user-services/user.service';
import { ToastService } from '../../../services/toast.service';

interface BookEntry {
  book_id: number;
  title: string;
  cover_image: string;
  description: string;
  showDescriptionInput: boolean;
}

@Component({
  selector: 'app-creating-list',
  standalone: false,
  templateUrl: './creating-list.component.html',
  styleUrls: ['./creating-list.component.css']
})
export class CreatingListComponent implements OnInit, OnDestroy {

  list = { title: '', description: '', books: [] as BookEntry[] };

  userId: number | null = null;
  query = '';
  searchResults: any[] = [];
  dropdownVisible = false;
  isSubmitting = false;

  private destroy$ = new Subject<void>();
  private searchTerms$ = new Subject<string>();

  constructor(
    private searchService: SearchService,
    public router: Router,
    private bookService: BookService,
    private customListsService: CustomListsService,
    private userService: UserService,
    private toastService: ToastService,
  ) {
    this.searchTerms$.pipe(
      debounceTime(300),
      takeUntil(this.destroy$)
    ).subscribe(query => this.performSearch(query));
  }

  ngOnInit() {
    this.userId = this.userService.getCurrentUserId();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch() {
    if (this.query.length > 2) {
      this.searchTerms$.next(this.query);
    } else {
      this.dropdownVisible = false;
    }
  }

  performSearch(query: string) {
    this.searchService.searchBooks(query).subscribe({
      next: (books) => {
        if (books && Array.isArray(books.items)) {
          this.searchResults = books.items;
          this.dropdownVisible = true;
        } else {
          this.dropdownVisible = false;
        }
      },
      error: () => { this.dropdownVisible = false; }
    });
  }

  onSelectItem(item: any) {
    this.dropdownVisible = false;
    this.query = '';
    this.bookService.addBook(item).subscribe(() => {
      this.bookService.getBookByGoogleId(item.id).subscribe(bookDetail => {
        this.addBook(bookDetail);
      });
    });
  }

  addBook(bookDetail: any) {
    const b = bookDetail.book;
    if (this.list.books.some(entry => entry.book_id === b.book_id)) {
      this.toastService.show('Book already in list', 'info');
      return;
    }
    this.list.books.push({
      book_id: b.book_id,
      title: b.title,
      cover_image: b.cover_image ?? '',
      description: '',
      showDescriptionInput: false,
    });
  }

  toggleDescriptionInput(index: number) {
    this.list.books[index].showDescriptionInput = !this.list.books[index].showDescriptionInput;
  }

  removeBook(index: number) {
    this.list.books.splice(index, 1);
  }

  onSubmit() {
    if (!this.list.title.trim()) {
      this.toastService.show('Please enter a list title', 'error');
      return;
    }
    this.isSubmitting = true;
    this.customListsService.createList(this.userId, this.list.title, this.list.description).subscribe({
      next: (response: any) => {
        const listId = response.list.list_id;
        if (this.list.books.length === 0) {
          this.toastService.show('List created!', 'success');
          this.router.navigate(['/profile', this.userId]);
          return;
        }
        const requests = this.list.books.map(book =>
          this.customListsService.addBookToList(listId, book.book_id, book.description)
        );
        forkJoin(requests).subscribe({
          next: () => {
            this.toastService.show('List created!', 'success');
            this.router.navigate(['/profile', this.userId]);
          },
          error: () => {
            this.isSubmitting = false;
            this.toastService.show('List created but some books could not be added', 'info');
            this.router.navigate(['/profile', this.userId]);
          }
        });
      },
      error: () => {
        this.isSubmitting = false;
        this.toastService.show('Failed to create list', 'error');
      }
    });
  }
}
