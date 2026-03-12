import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { UserBookService } from '../../../services/portal-services/user-book.service';
import { CriticService } from '../../../services/portal-services/critic.service';
import { LikeService } from '../../../services/portal-services/like.service';
import { CustomListsService } from '../../../services/portal-services/custom-lists.service';
import { UserService } from '../../../services/user-services/user.service';
import { RoleService } from '../../../services/user-services/role.service';
import { Review, Like, LikeUser, CustomList, AppUser, ReviewLikeState } from '../../../models/models';
import { FollowingService } from '../../../services/portal-services/following.service';
import { ConfirmDialogService } from '../../../services/confirm-dialog.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent implements OnInit {
  userId: number | null = null;
  currentUserId: number | null = null;
  currentStatus: number | null = null;

  books: any[] = [];
  lists: CustomList[] = [];
  reviews: Review[] = [];
  editingReview: Review | null = null;
  user: AppUser | null = null;
  isAdmin = false;

  mosaicCovers: { src: string; id: string }[] = [];
  currentlyReading: any | null = null;
  readCount = 0;
  followers: { user_id: number; username: string }[] = [];
  following: { user_id: number; username: string }[] = [];
  showFollowers = false;
  showFollowing = false;

  hoverState: Record<number, boolean> = {};
  likeState: Partial<Record<number, ReviewLikeState>> = {};

  constructor(
    private userBookService: UserBookService,
    private criticService: CriticService,
    private router: Router,
    private route: ActivatedRoute,
    private likesService: LikeService,
    private customListsService: CustomListsService,
    private userService: UserService,
    private roleService: RoleService,
    private followingService: FollowingService,
    private confirmService: ConfirmDialogService
  ) {}

  ngOnInit(): void {
    this.currentUserId = this.userService.getCurrentUserId();
    this.route.params.subscribe((params) => {
      this.userId = +params['id'];
      this.loadUserProfile();
      this.loadLists();
      this.filterBooks(1);
      this.loadUserReviews();
      this.checkIfAdmin();
      this.userBookService.getBooksByStatus(this.userId, 2).subscribe({
        next: r => { this.readCount = r.status === 'OK' ? (r.books?.length ?? 0) : 0; }
      });
      this.userBookService.getBooksByStatus(this.userId, 1).subscribe({
        next: r => { this.currentlyReading = r.status === 'OK' ? (r.books?.[0] ?? null) : null; }
      });
      this.followingService.getFollowers(this.userId).subscribe({
        next: r => { this.followers = r.status === 'OK' ? (r.followers ?? []) : []; }
      });
      this.followingService.getFollowing(this.userId).subscribe({
        next: r => { this.following = r.status === 'OK' ? (r.following ?? []) : []; }
      });
    });
  }

  get avgRating(): string {
    if (!this.reviews.length) return '—';
    const avg = this.reviews.reduce((s, r) => s + r.rating, 0) / this.reviews.length;
    return avg.toFixed(1);
  }

  getMosaicTransform(i: number): string {
    const angles = [-6, 3, -3, 5, -5, 2, -2, 4, -4, 6, -1, 1];
    return `rotate(${angles[i % angles.length]}deg)`;
  }

  loadUserProfile(): void {
    this.userService.getUserById(this.userId).subscribe({
      next: (response) => {
        if (response.status === 'OK') this.user = response.user;
      },
      error: (err) => console.error('Error fetching user profile', err),
    });
  }

  loadLists(): void {
    this.customListsService.getAllListsFromAUser(this.userId).subscribe({
      next: (response) => {
        if (response.status === 'OK') this.lists = response.lists;
      },
    });
  }

  checkIfAdmin(): void {
    this.roleService.getUserRoles(this.currentUserId).subscribe({
      next: (response) => {
        this.isAdmin = response.userRoles?.some((r: any) => r.Role?.role_name === 'Admin') ?? false;
      },
    });
  }

  filterBooks(statusId: number): void {
    this.currentStatus = statusId;
    if (!this.userId) return;
    this.userBookService.getBooksByStatus(this.userId, statusId).subscribe({
      next: (response) => {
        if (response.status === 'OK') this.books = response.books;
      },
    });
  }

  loadUserReviews(): void {
    if (!this.userId) return;
    this.criticService.getCriticsByUserId(this.userId).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.reviews = response.reviews;
          this.reviews.forEach((r) => this.loadLikes(r.critic_id));
          const seen = new Set<string>();
          this.mosaicCovers = this.reviews
            .filter(r => r.Book.cover_image && !seen.has(r.Book.google_books_id) && seen.add(r.Book.google_books_id))
            .slice(0, 12)
            .map(r => ({ src: r.Book.cover_image!, id: r.Book.google_books_id }));
        }
      },
    });
  }

  loadLikes(criticId: number): void {
    this.likesService.getLikesForReview(criticId).subscribe({
      next: (response) => {
        if (response.status !== 'OK') return;
        const likes = response.likes as Like[];
        this.likeState[criticId] = {
          count: likes.length,
          hasLiked: likes.some((l) => l.user_id === this.currentUserId),
          users: likes.map((l): LikeUser => ({ user_id: l.user_id, username: l.User.username })),
        };
      },
    });
  }

  toggleLike(criticId: number): void {
    if (!this.currentUserId) return;
    const state = this.likeState[criticId];
    if (!state) return;

    if (state.hasLiked) {
      this.likesService.unlikeReview(criticId, this.currentUserId).subscribe({
        next: (r) => { if (r.status === 'OK') this.loadLikes(criticId); },
      });
    } else {
      this.likesService.likeReview(criticId, this.currentUserId).subscribe({
        next: (r) => { if (r.status === 'OK') this.loadLikes(criticId); },
      });
    }
  }

  editReview(review: Review): void {
    this.editingReview = { ...review };
  }

  updateReview(): void {
    if (!this.editingReview) return;
    this.criticService.updateCritic(this.editingReview.critic_id, this.editingReview).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.loadUserReviews();
          this.editingReview = null;
        }
      },
    });
  }

  deleteReview(reviewId: number): void {
    this.confirmService.confirm('Delete this review? This cannot be undone.').subscribe(ok => {
      if (!ok) return;
      this.likesService.destroyLikesFromAReview(reviewId).subscribe();
      this.criticService.deleteCritic(reviewId).subscribe({
        next: () => this.loadUserReviews(),
        error: (err) => console.error('Error deleting review', err),
      });
    });
  }

  cancelEdit(): void {
    this.editingReview = null;
  }

  deleteList(listId: number): void {
    this.customListsService.deleteList(listId).subscribe({
      next: () => { this.lists = this.lists.filter((l) => l.list_id !== listId); },
    });
  }

  viewReviewDetails(criticId: number): void {
    this.router.navigate(['/review', criticId]);
  }

  viewListDetails(listId: number): void {
    this.router.navigate(['/custom-lists', listId]);
  }

  navigateToCreateList(): void {
    this.router.navigate(['/create-list']);
  }

  onSelectBook(book: any): void {
    this.router.navigate(['/book', book.Book.google_books_id]);
  }

  isActive(statusId: number): boolean {
    return this.currentStatus === statusId;
  }

  toggleHover(criticId: number, visible: boolean): void {
    this.hoverState[criticId] = visible;
  }

  getStarsArray(rating: number): number[] {
    return Array.from({ length: 5 }, (_, i) => (i < rating ? 1 : 0));
  }

  getUserInitials(username: string | null): string {
    return username ? username.slice(0, 2).toUpperCase() : 'NA';
  }
}
