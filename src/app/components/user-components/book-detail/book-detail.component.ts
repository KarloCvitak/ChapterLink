import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { SearchService } from '../../../services/portal-services/search.service';
import { UserBookService } from '../../../services/portal-services/user-book.service';
import { UserService } from '../../../services/user-services/user.service';
import { burstConfetti } from '../../../utils/confetti';

@Component({
  selector: 'app-book-detail',
  standalone: false,
  templateUrl: './book-detail.component.html',
  styleUrls: ['./book-detail.component.css']
})
export class BookDetailComponent implements OnInit {
  bookId: string = '';
  book: any;
  userId: number | null = null;
  currentStatus: number | null = null;
  isFavorited = false;

  constructor(
    private route: ActivatedRoute,
    private location: Location,
    private searchService: SearchService,
    private userBookService: UserBookService,
    private userService: UserService
  ) {}

  ngOnInit() {
    this.userId = this.userService.getCurrentUserId();
    this.route.params.subscribe(params => {
      this.bookId = params['id'];
      this.searchService.searchBookById(this.bookId).subscribe(book => {
        this.book = book;
        if (this.userId) {
          this.getCurrentStatus();
          this.getFavoriteStatus();
        }
      });
    });
  }

  getCurrentStatus() {
    if (this.userId && this.book) {
      this.userBookService.getBookStatus(this.userId, this.book.id).subscribe(response => {
        if (response.status === 'OK') {
          this.currentStatus = response.status_id;
        }
      });
    }
  }

  getFavoriteStatus() {
    if (this.userId && this.book) {
      this.userBookService.getFavoriteStatus(this.userId, this.book.id).subscribe(response => {
        if (response.status === 'OK') {
          this.isFavorited = response.isFavorited;
        }
      });
    }
  }

  addToStatus(statusId: number) {
    if (this.userId && this.book) {
      if (this.currentStatus === statusId) {
        this.userBookService.removeBookStatus(this.userId, this.book.id).subscribe(() => {
          this.currentStatus = null;
        });
      } else {
        const prevStatus = this.currentStatus;
        this.userBookService.addBookToUserStatus(this.userId, this.book, statusId).subscribe(() => {
          if (statusId === 2 && prevStatus !== 2) burstConfetti();
          this.currentStatus = statusId;
        });
      }
    }
  }

  toggleFavorite() {
    if (!this.userId || !this.book) return;
    if (this.isFavorited) {
      this.userBookService.removeFavorite(this.userId, this.book.id).subscribe(() => {
        this.isFavorited = false;
      });
    } else {
      this.userBookService.addFavorite(this.userId, this.book).subscribe(() => {
        this.isFavorited = true;
      });
    }
  }

  goBack(): void { this.location.back(); }

  isActive(statusId: number): boolean {
    return this.currentStatus === statusId;
  }
}
