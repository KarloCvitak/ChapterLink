import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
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
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.css',
})
export class FeedComponent implements OnInit, OnDestroy {
  reviews: Review[] = [];
  currentUserId: number | null = null;
  editingReview: Review | null = null;
  isAdmin = false;
  isLoading = true;
  newReviewsAvailable = false;
  private knownCount = 0;
  private pollInterval: any;

  followedUsers: { user_id: number; username: string }[] = [];
  readonly MAX_BUBBLES = 8;

  /** hover visibility per critic_id */
  hoverState: Record<number, boolean> = {};
  /** like state per critic_id */
  likeState: Partial<Record<number, ReviewLikeState>> = {};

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
  }

  ngOnDestroy(): void {
    clearInterval(this.pollInterval);
  }

  loadReviews(): void {
    this.followingService.getReviewsFromFollowedUsers(this.currentUserId).subscribe({
      next: (data) => {
        this.reviews = data.reviews ?? [];
        this.reviews.forEach((r) => this.loadLikes(r.critic_id));
        const seen = new Set<number>();
        this.followedUsers = this.reviews
          .filter(r => r.user_id !== this.currentUserId && !seen.has(r.user_id) && seen.add(r.user_id))
          .map(r => ({ user_id: r.user_id, username: r.User.username }));
        this.knownCount = this.reviews.length;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching feed reviews', err);
        this.isLoading = false;
      },
    });
  }

  refresh(): void {
    this.isLoading = true;
    this.reviews = [];
    this.loadReviews();
  }

  private startPolling(): void {
    this.pollInterval = setInterval(() => {
      this.followingService.getReviewsFromFollowedUsers(this.currentUserId).subscribe({
        next: (data) => {
          const count = data.reviews?.length ?? 0;
          if (count > this.knownCount) this.newReviewsAvailable = true;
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
}
