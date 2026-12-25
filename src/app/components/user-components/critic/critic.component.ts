import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CriticService } from '../../../services/portal-services/critic.service';
import { UserBookService } from '../../../services/portal-services/user-book.service';
import { SearchService } from '../../../services/portal-services/search.service';
import { LikeService } from '../../../services/portal-services/like.service';
import { RoleService } from '../../../services/user-services/role.service';
import { UserService } from '../../../services/user-services/user.service';
import { ToastService } from '../../../services/toast.service';
import { Review, Like, LikeUser, GoogleBooksVolume, ReviewLikeState } from '../../../models/models';
import { burstConfetti } from '../../../utils/confetti';

@Component({
  selector: 'app-critic',
  standalone: false,
  templateUrl: './critic.component.html',
  styleUrls: ['./critic.component.css'],
})
export class CriticComponent implements OnInit {
  @Input() bookId!: string;

  userId: number | null = null;
  critics: any[] = [];
  newCritic = { rating: 0, review_text: '' };
  book: GoogleBooksVolume | null = null;
  currentStatus: number | null = null;
  isAdmin = false;

  filterRating: number | null = null;

  hoverState: Record<number, boolean> = {};
  likeState: Partial<Record<number, ReviewLikeState>> = {};

  constructor(
    private criticService: CriticService,
    private searchService: SearchService,
    private likeService: LikeService,
    private bookService: UserBookService,
    private router: Router,
    private roleService: RoleService,
    private userService: UserService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.userId = this.userService.getCurrentUserId();
    this.checkIfAdmin();
    this.searchService.searchBookById(this.bookId).subscribe({
      next: (book) => {
        this.book = book;
        this.loadCritics();
        if (this.userId) this.getCurrentStatus();
      },
    });
  }

  checkIfAdmin(): void {
    this.roleService.getUserRoles(this.userId).subscribe({
      next: (response) => {
        this.isAdmin = response.roles?.some((r: any) => r.role_name === 'Admin') ?? false;
      },
    });
  }

  loadCritics(): void {
    if (!this.book) return;
    this.criticService.getCriticsForBookByGoogleID(this.book.id).subscribe({
      next: (response) => {
        if (response.status !== 'OK') return;
        this.critics = [...response.reviews]
          .sort(
            (a: Review, b: Review) =>
              new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
          .map((c: Review) => ({ ...c, editMode: false, editCriticData: { ...c } }));

        this.critics.forEach((c) => this.loadLikes(c.critic_id));
      },
    });
  }

  loadLikes(criticId: number): void {
    this.likeService.getLikesForReview(criticId).subscribe({
      next: (response) => {
        if (response.status !== 'OK') return;
        const likes = response.likes as Like[];
        this.likeState[criticId] = {
          count: likes.length,
          hasLiked: likes.some((l) => l.user_id === this.userId),
          users: likes.map((l): LikeUser => ({ user_id: l.user_id, username: l.User.username })),
        };
      },
    });
  }

  toggleLike(criticId: number): void {
    if (!this.userId) return;
    const state = this.likeState[criticId];
    if (!state) return;

    if (state.hasLiked) {
      this.likeService.unlikeReview(criticId, this.userId).subscribe({
        next: (r) => {
          if (r.status === 'OK') {
            this.loadLikes(criticId);
            this.toastService.show('Like removed', 'info');
          }
        },
      });
    } else {
      this.likeService.likeReview(criticId, this.userId).subscribe({
        next: (r) => {
          if (r.status === 'OK') {
            this.loadLikes(criticId);
            this.toastService.show('Liked!', 'success');
          }
        },
      });
    }
  }

  addCritic(): void {
    if (!this.userId || !this.book) return;
    const isFirst = this.critics.length === 0;

    this.bookService.addBookToUserStatus(this.userId, this.book, 1).subscribe({
      next: () => {
        const criticData: Partial<Review> = {
          user_id: this.userId!,
          google_books_id: this.bookId,
          rating: this.newCritic.rating,
          review_text: this.newCritic.review_text,
        };
        this.criticService.addCritic(criticData).subscribe({
          next: (response) => {
            if (response.status === 'OK') {
              this.loadCritics();
              this.newCritic = { rating: 0, review_text: '' };
              this.toastService.show('Review posted!', 'success');
              if (isFirst) burstConfetti();
            }
          },
        });
      },
    });
  }

  getCurrentStatus(): void {
    if (!this.userId || !this.book) return;
    this.bookService.getBookStatus(this.userId, this.book.id).subscribe({
      next: (response) => {
        if (response.status === 'OK') this.currentStatus = response.status_id;
      },
    });
  }

  editCritic(critic: any): void {
    critic.editMode = true;
  }

  cancelEdit(critic: any): void {
    critic.editMode = false;
    critic.editCriticData = { ...critic };
  }

  updateCritic(critic: any): void {
    this.criticService.updateCritic(critic.editCriticData.critic_id, critic.editCriticData).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.loadCritics();
          this.toastService.show('Review updated', 'success');
        }
      },
    });
  }

  deleteCritic(criticId: number): void {
    this.criticService.deleteCritic(criticId).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.loadCritics();
          this.toastService.show('Review deleted', 'info');
        }
      },
    });
  }

  get filteredCritics(): any[] {
    if (this.filterRating === null) return this.critics;
    return this.critics.filter((c: any) => c.rating === this.filterRating);
  }

  setFilterRating(rating: number | null): void {
    this.filterRating = this.filterRating === rating ? null : rating;
  }

  get ratingStats(): { avg: string; dist: { star: number; count: number; pct: number }[] } {
    if (!this.critics.length) return { avg: '0', dist: [] };
    const avg = this.critics.reduce((s: number, c: any) => s + c.rating, 0) / this.critics.length;
    const dist = [5,4,3,2,1].map(star => {
      const count = this.critics.filter((c: any) => c.rating === star).length;
      return { star, count, pct: Math.round((count / this.critics.length) * 100) };
    });
    return { avg: avg.toFixed(1), dist };
  }

  viewReviewDetails(criticId: number): void {
    this.router.navigate(['/review', criticId]);
  }

  toggleHover(criticId: number, visible: boolean): void {
    this.hoverState[criticId] = visible;
  }

  getUserInitials(username: string | null): string {
    return username ? username.slice(0, 2).toUpperCase() : 'NA';
  }
}
