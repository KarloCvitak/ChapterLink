import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { COMMENTS_ENDPOINTS } from '../../url_constants/urlConstants';
import { Comment } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class CommentService {
  constructor(private http: HttpClient) {}

  addComment(commentData: Partial<Comment>): Observable<any> {
    return this.http.post(COMMENTS_ENDPOINTS.COMMENT, commentData);
  }

  getCommentsForReview(criticId: number, userId?: number | null, sort: 'top' | 'new' = 'top'): Observable<any> {
    let params = new HttpParams().set('sort', sort);
    if (userId != null) params = params.set('userId', userId);
    return this.http.get(`${COMMENTS_ENDPOINTS.COMMENT_FOR_REVIEW}${criticId}`, { params });
  }

  updateComment(commentId: number, commentData: Partial<Comment>): Observable<any> {
    return this.http.put(`${COMMENTS_ENDPOINTS.COMMENT}${commentId}`, commentData);
  }

  deleteComment(commentId: number): Observable<any> {
    return this.http.delete(`${COMMENTS_ENDPOINTS.COMMENT}${commentId}`);
  }

  voteComment(commentId: number, userId: number): Observable<any> {
    return this.http.post(COMMENTS_ENDPOINTS.VOTE(commentId), { user_id: userId });
  }

  unvoteComment(commentId: number, userId: number): Observable<any> {
    return this.http.delete(COMMENTS_ENDPOINTS.VOTE(commentId), { body: { user_id: userId } });
  }
}
