import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { getAvatarColor } from '../../../utils/avatar-color';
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
  standalone: false,
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent implements OnInit {
  userId: number | null = null;
  currentUserId: number | null = null;
  currentStatus: number | null = null;
  getAvatarColor = getAvatarColor;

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

  shelfView: 'list' | 'spine' = 'list';
  readonly currentYear = new Date().getFullYear();

  // Reading goal
  readingGoal = 0;
  editingGoal = false;
  goalInputValue = 0;

  // Activity heatmap
  heatmapCells: { date: string; count: number; level: number }[] = [];

  activeTab: 'shelf' | 'reviews' | 'liked' | 'lists' = 'shelf';
  likedReviews: Review[] = [];
  likedLikeState: Partial<Record<number, ReviewLikeState>> = {};

  // Pagination state
  reviewsTotal = 0;
  reviewsOffset = 0;
  likedTotal = 0;
  likedOffset = 0;
  booksTotal = 0;
  booksOffset = 0;
  isLoadingMoreReviews = false;
  isLoadingMoreLiked = false;
  isLoadingMoreBooks = false;
  private readonly PAGE_SIZE = 10;
  private readonly BOOKS_PAGE_SIZE = 12;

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
      this.loadReadingGoal();
      this.loadUserProfile();
      this.loadLists();
      this.filterBooks(1);
      this.loadUserReviews();
      this.checkIfAdmin();
      this.userBookService.getBooksByStatus(this.userId, 2, 1, 0).subscribe({
        next: r => { this.readCount = r.status === 'OK' ? (r.total ?? 0) : 0; }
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
      this.userBookService.getBooksByStatus(this.userId, 4).subscribe({
        next: r => {
          if (r.status === 'OK') {
            const favBooks: any[] = r.books ?? [];
            const seen = new Set<string>();
            this.mosaicCovers = favBooks
              .filter(b => b.Book.cover_image && !seen.has(b.Book.google_books_id) && seen.add(b.Book.google_books_id))
              .slice(0, 12)
              .map(b => ({ src: b.Book.cover_image!, id: b.Book.google_books_id }));
          }
        }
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
        this.isAdmin = response.roles?.some((r: any) => r.role_name === 'Admin') ?? false;
      },
    });
  }

  get hasMoreReviews(): boolean { return this.reviews.length < this.reviewsTotal; }
  get hasMoreLiked(): boolean { return this.likedReviews.length < this.likedTotal; }
  get hasMoreBooks(): boolean { return this.books.length < this.booksTotal; }

  setTab(tab: string): void {
    this.activeTab = tab as 'shelf' | 'reviews' | 'liked' | 'lists';
    if (tab === 'liked' && this.likedReviews.length === 0) {
      this.loadLikedReviews();
    }
  }

  loadLikedReviews(): void {
    this.likedOffset = 0;
    this.likesService.getLikedReviewsByUser(this.userId, this.PAGE_SIZE, 0).subscribe({
      next: (r) => {
        if (r.status === 'OK') {
          this.likedReviews = r.reviews ?? [];
          this.likedTotal = r.total ?? 0;
          this.likedOffset = this.likedReviews.length;
          this.likedReviews.forEach(rev => this.loadLikedLikes(rev.critic_id));
        }
      }
    });
  }

  loadMoreLiked(): void {
    if (this.isLoadingMoreLiked || !this.hasMoreLiked) return;
    this.isLoadingMoreLiked = true;
    this.likesService.getLikedReviewsByUser(this.userId, this.PAGE_SIZE, this.likedOffset).subscribe({
      next: (r) => {
        if (r.status === 'OK') {
          const newItems: Review[] = r.reviews ?? [];
          this.likedTotal = r.total ?? this.likedTotal;
          this.likedOffset += newItems.length;
          this.likedReviews = [...this.likedReviews, ...newItems];
          newItems.forEach(rev => this.loadLikedLikes(rev.critic_id));
        }
        this.isLoadingMoreLiked = false;
      },
      error: () => { this.isLoadingMoreLiked = false; },
    });
  }

  loadLikedLikes(criticId: number): void {
    this.likesService.getLikesForReview(criticId).subscribe({
      next: (response) => {
        if (response.status !== 'OK') return;
        const likes = response.likes as Like[];
        this.likedLikeState[criticId] = {
          count: likes.length,
          hasLiked: likes.some((l) => l.user_id === this.currentUserId),
          users: likes.map((l): LikeUser => ({ user_id: l.user_id, username: l.User.username })),
        };
      },
    });
  }

  filterBooks(statusId: number): void {
    this.currentStatus = statusId;
    if (!this.userId) return;
    this.booksOffset = 0;
    this.userBookService.getBooksByStatus(this.userId, statusId, this.BOOKS_PAGE_SIZE, 0).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.books = response.books;
          this.booksTotal = response.total ?? 0;
          this.booksOffset = this.books.length;
        }
      },
    });
  }

  loadMoreBooks(): void {
    if (this.isLoadingMoreBooks || !this.hasMoreBooks || !this.userId || !this.currentStatus) return;
    this.isLoadingMoreBooks = true;
    this.userBookService.getBooksByStatus(this.userId, this.currentStatus, this.BOOKS_PAGE_SIZE, this.booksOffset).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.booksTotal = response.total ?? this.booksTotal;
          this.booksOffset += response.books?.length ?? 0;
          this.books = [...this.books, ...(response.books ?? [])];
        }
        this.isLoadingMoreBooks = false;
      },
      error: () => { this.isLoadingMoreBooks = false; },
    });
  }

  loadUserReviews(): void {
    if (!this.userId) return;
    this.reviewsOffset = 0;
    this.criticService.getCriticsByUserId(this.userId, this.PAGE_SIZE, 0).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.reviews = response.reviews;
          this.reviewsTotal = response.total ?? 0;
          this.reviewsOffset = this.reviews.length;
          this.reviews.forEach((r) => this.loadLikes(r.critic_id));
          this.buildHeatmap();
        }
      },
    });
  }

  loadMoreReviews(): void {
    if (this.isLoadingMoreReviews || !this.hasMoreReviews || !this.userId) return;
    this.isLoadingMoreReviews = true;
    this.criticService.getCriticsByUserId(this.userId, this.PAGE_SIZE, this.reviewsOffset).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          const newItems: Review[] = response.reviews ?? [];
          this.reviewsTotal = response.total ?? this.reviewsTotal;
          this.reviewsOffset += newItems.length;
          this.reviews = [...this.reviews, ...newItems];
          newItems.forEach((r) => this.loadLikes(r.critic_id));
        }
        this.isLoadingMoreReviews = false;
      },
      error: () => { this.isLoadingMoreReviews = false; },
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

  // ── Reading goal ──────────────────────────────────────────

  loadReadingGoal(): void {
    if (!this.userId) return;
    this.userService.getReadingGoal(this.userId).subscribe({
      next: (r) => {
        if (r.status === 'OK') {
          this.readingGoal = r.reading_goal ?? 0;
          this.goalInputValue = this.readingGoal;
        }
      },
    });
  }

  get goalProgress(): number {
    if (!this.readingGoal) return 0;
    return Math.min(100, Math.round((this.readCount / this.readingGoal) * 100));
  }

  saveReadingGoal(): void {
    if (!this.userId) return;
    const val = Math.max(0, Math.round(this.goalInputValue));
    this.userService.setReadingGoal(this.userId, val || null).subscribe({
      next: (r) => {
        if (r.status === 'OK') {
          this.readingGoal = r.reading_goal ?? 0;
          this.editingGoal = false;
        }
      },
    });
  }

  // ── Activity heatmap ──────────────────────────────────────

  private dateKey(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  buildHeatmap(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const countByDate: Record<string, number> = {};
    this.reviews.forEach((r) => {
      const key = this.dateKey(new Date(r.created_at));
      countByDate[key] = (countByDate[key] || 0) + 1;
    });

    // Align start to the most recent Sunday before 52 weeks ago
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 52 * 7 + 1);
    startDate.setDate(startDate.getDate() - startDate.getDay());

    this.heatmapCells = [];
    for (let col = 0; col < 53; col++) {
      for (let row = 0; row < 7; row++) {
        const d = new Date(startDate);
        d.setDate(startDate.getDate() + col * 7 + row);
        const isFuture = d > today;
        const key = this.dateKey(d);
        const count = isFuture ? 0 : (countByDate[key] || 0);
        const level = isFuture ? -1 : (count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : 3);
        this.heatmapCells.push({ date: key, count, level });
      }
    }
  }
}
