import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { COMMENTS_ENDPOINTS } from '../../url_constants/urlConstants';
import { Comment } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class CommentService {
  constructor(private http: HttpClient) {}

  addComment(commentData: Partial<Comment>): Observable<any> {
    return this.http.post(COMMENTS_ENDPOINTS.COMMENT, commentData);
  }

  getCommentsForReview(criticId: number): Observable<any> {
    return this.http.get(`${COMMENTS_ENDPOINTS.COMMENT_FOR_REVIEW}${criticId}`);
  }

  updateComment(commentId: number, commentData: Partial<Comment>): Observable<any> {
    return this.http.put(`${COMMENTS_ENDPOINTS.COMMENT}${commentId}`, commentData);
  }

  deleteComment(commentId: number): Observable<any> {
    return this.http.delete(`${COMMENTS_ENDPOINTS.COMMENT}${commentId}`);
  }
}
