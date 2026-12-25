import { Component, OnInit, OnDestroy, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { getAvatarColor } from '../../../utils/avatar-color';
import { FollowingService } from '../../../services/portal-services/following.service';
import { CriticService } from '../../../services/portal-services/critic.service';
import { LikeService } from '../../../services/portal-services/like.service';
import { RoleService } from '../../../services/user-services/role.service';
import { UserService } from '../../../services/user-services/user.service';
import { ToastService } from '../../../services/toast.service';
import { ConfirmDialogService } from '../../../services/confirm-dialog.service';
import { Review, Like, LikeUser, ReviewLikeState } from '../../../models/models';

@Component({
  selector: 'app-feed',
  standalone: false,
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.css',
})
export class FeedComponent implements OnInit, AfterViewInit, OnDestroy {
  reviews: Review[] = [];
  currentUserId: number | null = null;
  editingReview: Review | null = null;
  isAdmin = false;
  isLoading = true;
  isLoadingMore = false;
  newReviewsAvailable = false;
  feedTotal = 0;
  private feedOffset = 0;
  private readonly FEED_LIMIT = 20;
  private knownTotal = 0;
  private pollInterval: any;

  followedUsers: { user_id: number; username: string }[] = [];
  readonly MAX_BUBBLES = 10;

  @ViewChild('feedSentinel') feedSentinel!: ElementRef;
  private scrollObserver: IntersectionObserver | null = null;

  feedTab: 'following' | 'discover' = 'following';
  discoverReviews: any[] = [];
  trendingReviews: any[] = [];
  discoverLikeState: Partial<Record<number, ReviewLikeState>> = {};
  isLoadingDiscover = false;
  discoverLoaded = false;

  /** hover visibility per critic_id */
  hoverState: Record<number, boolean> = {};
  /** like state per critic_id */
  likeState: Partial<Record<number, ReviewLikeState>> = {};
  getAvatarColor = getAvatarColor;

  get visibleFollowed() { return this.followedUsers.slice(0, this.MAX_BUBBLES); }
  get hiddenFollowedCount() { return Math.max(0, this.followedUsers.length - this.MAX_BUBBLES); }

  constructor(
    private followingService: FollowingService,
    private criticService: CriticService,
    private likesService: LikeService,
    private roleService: RoleService,
    private userService: UserService,
    private toastService: ToastService,
    private confirmService: ConfirmDialogService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUserId = this.userService.getCurrentUserId();
    this.loadReviews();
    this.checkIfAdmin();
    this.startPolling();
    this.loadTrending();
  }

  ngAfterViewInit(): void {
    this.setupScrollObserver();
  }

  private setupScrollObserver(): void {
    this.scrollObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && this.feedTab === 'following') {
          this.loadMoreFeed();
        }
      },
      { rootMargin: '300px' }
    );
    if (this.feedSentinel) {
      this.scrollObserver.observe(this.feedSentinel.nativeElement);
    }
  }

  ngOnDestroy(): void {
    clearInterval(this.pollInterval);
    this.scrollObserver?.disconnect();
  }

  get hasMoreFeed(): boolean {
    return this.reviews.length < this.feedTotal;
  }

  loadReviews(): void {
    this.feedOffset = 0;
    this.followingService.getReviewsFromFollowedUsers(this.currentUserId, this.FEED_LIMIT, 0).subscribe({
      next: (data) => {
        this.reviews = data.reviews ?? [];
        this.feedTotal = data.total ?? 0;
        this.feedOffset = this.reviews.length;
        this.reviews.forEach((r) => this.loadLikes(r.critic_id));
        const seen = new Set<number>();
        this.followedUsers = this.reviews
          .filter(r => r.user_id !== this.currentUserId && !seen.has(r.user_id) && seen.add(r.user_id))
          .map(r => ({ user_id: r.user_id, username: r.User.username }));
        this.knownTotal = this.feedTotal;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching feed reviews', err);
        this.isLoading = false;
      },
    });
  }

  loadMoreFeed(): void {
    if (this.isLoadingMore || !this.hasMoreFeed) return;
    this.isLoadingMore = true;
    this.followingService.getReviewsFromFollowedUsers(this.currentUserId, this.FEED_LIMIT, this.feedOffset).subscribe({
      next: (data) => {
        const newReviews: Review[] = data.reviews ?? [];
        this.feedTotal = data.total ?? this.feedTotal;
        this.feedOffset += newReviews.length;
        this.reviews = [...this.reviews, ...newReviews];
        newReviews.forEach((r) => this.loadLikes(r.critic_id));
        this.isLoadingMore = false;
      },
      error: () => { this.isLoadingMore = false; },
    });
  }

  refresh(): void {
    this.isLoading = true;
    this.reviews = [];
    this.newReviewsAvailable = false;
    this.loadReviews();
  }

  private startPolling(): void {
    this.pollInterval = setInterval(() => {
      this.followingService.getReviewsFromFollowedUsers(this.currentUserId, 1, 0).subscribe({
        next: (data) => {
          const total = data.total ?? 0;
          if (total > this.knownTotal) this.newReviewsAvailable = true;
        }
      });
    }, 30000);
  }

  dismissNewReviews(): void {
    this.newReviewsAvailable = false;
    this.refresh();
  }

  checkIfAdmin(): void {
    this.roleService.getUserRoles(this.currentUserId).subscribe({
      next: (response) => {
        this.isAdmin = response.roles?.some((r: any) => r.role_name === 'Admin') ?? false;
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
        next: (r) => {
          if (r.status === 'OK') {
            this.loadLikes(criticId);
            this.toastService.show('Like removed', 'info');
          }
        },
      });
    } else {
      this.likesService.likeReview(criticId, this.currentUserId).subscribe({
        next: (r) => {
          if (r.status === 'OK') {
            this.loadLikes(criticId);
            this.toastService.show('Liked!', 'success');
          }
        },
      });
    }
  }

  editReview(review: Review): void {
    this.editingReview = { ...review };
  }

  cancelEdit(): void {
    this.editingReview = null;
  }

  updateReview(): void {
    if (!this.editingReview) return;
    this.criticService.updateCritic(this.editingReview.critic_id, this.editingReview).subscribe({
      next: () => {
        this.loadReviews();
        this.cancelEdit();
        this.toastService.show('Review updated', 'success');
      },
      error: (err) => console.error('Error updating review', err),
    });
  }

  deleteReview(reviewId: number): void {
    this.confirmService.confirm('Delete this review? This cannot be undone.').subscribe(ok => {
      if (!ok) return;
      this.likesService.destroyLikesFromAReview(reviewId).subscribe();
      this.criticService.deleteCritic(reviewId).subscribe({
        next: () => { this.loadReviews(); this.toastService.show('Review deleted', 'info'); },
        error: (err) => console.error('Error deleting review', err),
      });
    });
  }

  canEditOrDelete(review: Review): boolean {
    return review.user_id === this.currentUserId || this.isAdmin;
  }

  viewReviewDetails(criticId: number): void {
    this.router.navigate(['/review', criticId]);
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

  loadTrending(): void {
    this.criticService.getTrendingReviews().subscribe({
      next: (data) => { this.trendingReviews = data.reviews ?? []; },
    });
  }

  setFeedTab(tab: 'following' | 'discover'): void {
    this.feedTab = tab;
    if (tab === 'discover' && !this.discoverLoaded) {
      this.isLoadingDiscover = true;
      this.discoverLoaded = true;
      this.criticService.getDiscoverReviews(this.currentUserId!).subscribe({
        next: (data) => {
          this.discoverReviews = data.reviews ?? [];
          this.discoverReviews.forEach((r) => this.loadDiscoverLike(r.critic_id));
          this.isLoadingDiscover = false;
        },
        error: () => { this.isLoadingDiscover = false; },
      });
    }
  }

  loadDiscoverLike(criticId: number): void {
    this.likesService.getLikesForReview(criticId).subscribe({
      next: (response) => {
        if (response.status !== 'OK') return;
        const likes = response.likes as Like[];
        this.discoverLikeState[criticId] = {
          count: likes.length,
          hasLiked: likes.some((l) => l.user_id === this.currentUserId),
          users: likes.map((l): LikeUser => ({ user_id: l.user_id, username: l.User.username })),
        };
      },
    });
  }

  toggleDiscoverLike(criticId: number): void {
    if (!this.currentUserId) return;
    const state = this.discoverLikeState[criticId];
    if (!state) return;
    if (state.hasLiked) {
      this.likesService.unlikeReview(criticId, this.currentUserId).subscribe({
        next: (r) => { if (r.status === 'OK') { this.loadDiscoverLike(criticId); this.toastService.show('Like removed', 'info'); } },
      });
    } else {
      this.likesService.likeReview(criticId, this.currentUserId).subscribe({
        next: (r) => { if (r.status === 'OK') { this.loadDiscoverLike(criticId); this.toastService.show('Liked!', 'success'); } },
      });
    }
  }
}
