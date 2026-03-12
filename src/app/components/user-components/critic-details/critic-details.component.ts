import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { CriticService } from '../../../services/portal-services/critic.service';
import { SearchService } from '../../../services/portal-services/search.service';
import { CommentService } from '../../../services/portal-services/comment.service';
import { LikeService } from '../../../services/portal-services/like.service';
import { RoleService } from '../../../services/user-services/role.service';
import { UserService } from '../../../services/user-services/user.service';
import { ConfirmDialogService } from '../../../services/confirm-dialog.service';
import { Review, Comment, Like, LikeUser, GoogleBooksVolume, ReviewLikeState } from '../../../models/models';

@Component({
  selector: 'app-critic-details',
  templateUrl: './critic-details.component.html',
  styleUrls: ['./critic-details.component.css'],
})
export class CriticDetailsComponent implements OnInit {
  userId: number | null = null;
  review: Review | null = null;
  book: GoogleBooksVolume | null = null;
  editingReview: Review | null = null;

  comments: Comment[] = [];
  newComment = '';
  editingComment: Comment | null = null;

  isAdmin = false;
  hoverState: Record<number, boolean> = {};
  likeState: Partial<Record<number, ReviewLikeState>> = {};

  constructor(
    private criticService: CriticService,
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private searchService: SearchService,
    private commentService: CommentService,
    private likesService: LikeService,
    private roleService: RoleService,
    private userService: UserService,
    private confirmService: ConfirmDialogService
  ) {}

  ngOnInit(): void {
    this.userId = this.userService.getCurrentUserId();
    this.checkIfAdmin();

    const criticId = Number(this.route.snapshot.paramMap.get('id'));
    if (criticId) {
      // Load review first — book details are loaded after, inside the callback
      this.loadReviewDetails(criticId);
      this.loadComments(criticId);
    }
  }

  checkIfAdmin(): void {
    this.roleService.getUserRoles(this.userId).subscribe({
      next: (res) => {
        this.isAdmin = res.roles?.some((r: any) => r.role_name === 'Admin') ?? false;
      },
    });
  }

  loadReviewDetails(criticId: number): void {
    this.criticService.getCriticById(criticId).subscribe({
      next: (response) => {
        if (response.status !== 'OK') return;
        this.review = response.review as Review;
        // Only now is this.review available — safe to access review.Book
        this.loadBookDetails(this.review.Book.google_books_id);
        this.loadLikes(this.review.critic_id);
      },
    });
  }

  loadBookDetails(googleBooksId: string): void {
    this.searchService.searchBookById(googleBooksId).subscribe({
      next: (book) => { this.book = book; },
    });
  }

  loadLikes(criticId: number): void {
    this.likesService.getLikesForReview(criticId).subscribe({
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
      this.likesService.unlikeReview(criticId, this.userId).subscribe({
        next: (r) => { if (r.status === 'OK') this.loadLikes(criticId); },
      });
    } else {
      this.likesService.likeReview(criticId, this.userId).subscribe({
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
          this.loadReviewDetails(this.editingReview!.critic_id);
          this.editingReview = null;
        }
      },
    });
  }

  goBack(): void { this.location.back(); }

  deleteReview(reviewId: number): void {
    this.confirmService.confirm('Delete this review? This cannot be undone.').subscribe(ok => {
      if (!ok) return;
      this.likesService.destroyLikesFromAReview(reviewId).subscribe();
      this.criticService.deleteCritic(reviewId).subscribe({
        next: () => this.router.navigate(['']),
      });
    });
  }

  cancelEdit(): void {
    this.editingReview = null;
  }

  loadComments(criticId: number): void {
    this.commentService.getCommentsForReview(criticId).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.comments = this.sortByDate(response.comments);
        }
      },
    });
  }

  addComment(): void {
    if (!this.newComment.trim() || !this.review) return;

    const comment: Partial<Comment> = {
      user_id: this.userId!,
      comment_text: this.newComment,
      critic_id: this.review.critic_id,
      created_at: new Date().toISOString(),
    };

    this.commentService.addComment(comment).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.newComment = '';
          this.loadComments(this.review!.critic_id);
        }
      },
    });
  }

  editComment(comment: Comment): void {
    this.editingComment = { ...comment };
  }

  updateComment(): void {
    if (!this.editingComment) return;
    this.commentService.updateComment(this.editingComment.comment_id, this.editingComment).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          const idx = this.comments.findIndex((c) => c.comment_id === this.editingComment!.comment_id);
          if (idx !== -1) this.comments[idx] = this.editingComment!;
          this.comments = this.sortByDate(this.comments);
          this.editingComment = null;
        }
      },
    });
  }

  deleteComment(commentId: number): void {
    this.commentService.deleteComment(commentId).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.comments = this.sortByDate(this.comments.filter((c) => c.comment_id !== commentId));
        }
      },
    });
  }

  cancelEditComment(): void {
    this.editingComment = null;
  }

  toggleHover(criticId: number, visible: boolean): void {
    this.hoverState[criticId] = visible;
  }

  getUserInitials(username: string | null): string {
    return username ? username.slice(0, 2).toUpperCase() : 'NA';
  }

  private sortByDate<T extends { created_at: string }>(items: T[]): T[] {
    return [...items].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }
}
