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
  standalone: false,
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

  // Discussion / thread features
  sortOrder: 'top' | 'new' = 'top';
  replyingToId: number | null = null;
  replyText: Record<number, string> = {};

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

  deleteReview(reviewId: number): void {
    this.confirmService.confirm('Delete this review? This cannot be undone.').subscribe(ok => {
      if (!ok) return;
      this.likesService.destroyLikesFromAReview(reviewId).subscribe();
      this.criticService.deleteCritic(reviewId).subscribe({
        next: () => this.router.navigate(['']),
      });
    });
  }

  cancelEdit(): void { this.editingReview = null; }

  // ── Comments / Discussion ──────────────────────────────

  loadComments(criticId: number): void {
    this.commentService.getCommentsForReview(criticId, this.userId, this.sortOrder).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.comments = response.comments;
        }
      },
    });
  }

  setSortOrder(order: 'top' | 'new'): void {
    if (this.sortOrder === order) return;
    this.sortOrder = order;
    if (this.review) this.loadComments(this.review.critic_id);
  }

  addComment(): void {
    if (!this.newComment.trim() || !this.review) return;
    this.commentService.addComment({
      user_id: this.userId!,
      comment_text: this.newComment,
      critic_id: this.review.critic_id,
    }).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.newComment = '';
          this.loadComments(this.review!.critic_id);
        }
      },
    });
  }

  startReply(commentId: number): void {
    this.replyingToId = this.replyingToId === commentId ? null : commentId;
    if (!this.replyText[commentId]) this.replyText[commentId] = '';
  }

  cancelReply(): void {
    this.replyingToId = null;
  }

  submitReply(parentComment: Comment): void {
    const text = this.replyText[parentComment.comment_id]?.trim();
    if (!text || !this.review) return;
    this.commentService.addComment({
      user_id: this.userId!,
      comment_text: text,
      critic_id: this.review.critic_id,
      parent_comment_id: parentComment.comment_id,
    }).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.replyText[parentComment.comment_id] = '';
          this.replyingToId = null;
          this.loadComments(this.review!.critic_id);
        }
      },
    });
  }

  toggleVote(comment: Comment): void {
    if (!this.userId) return;
    if (comment.hasVoted) {
      this.commentService.unvoteComment(comment.comment_id, this.userId).subscribe({
        next: () => {
          comment.hasVoted = false;
          comment.upvote_count = (comment.upvote_count ?? 1) - 1;
        },
      });
    } else {
      this.commentService.voteComment(comment.comment_id, this.userId).subscribe({
        next: () => {
          comment.hasVoted = true;
          comment.upvote_count = (comment.upvote_count ?? 0) + 1;
        },
      });
    }
  }

  editComment(comment: Comment): void {
    this.editingComment = { ...comment };
  }

  updateComment(): void {
    if (!this.editingComment) return;
    this.commentService.updateComment(this.editingComment.comment_id, this.editingComment).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.editingComment = null;
          if (this.review) this.loadComments(this.review.critic_id);
        }
      },
    });
  }

  deleteComment(commentId: number): void {
    this.commentService.deleteComment(commentId).subscribe({
      next: () => {
        if (this.review) this.loadComments(this.review.critic_id);
      },
    });
  }

  cancelEditComment(): void { this.editingComment = null; }

  goBack(): void { this.location.back(); }

  toggleHover(criticId: number, visible: boolean): void {
    this.hoverState[criticId] = visible;
  }

  getUserInitials(username: string | null): string {
    return username ? username.slice(0, 2).toUpperCase() : 'NA';
  }
}
