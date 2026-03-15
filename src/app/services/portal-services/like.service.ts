import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LIKE_ENDPOINTS } from '../../url_constants/urlConstants';

@Injectable({ providedIn: 'root' })
export class LikeService {
  private readonly baseUrl = LIKE_ENDPOINTS.BASE;

  constructor(private http: HttpClient) {}

  getLikesForReview(criticId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/critic/${criticId}`);
  }

  likeReview(criticId: string | number, userId: number): Observable<any> {
    return this.http.post<any>(this.baseUrl, { critic_id: criticId, user_id: userId });
  }

  getTopLikes(): Observable<any> {
    return this.http.get(`${this.baseUrl}/top-critics`);
  }

  /** Removes all likes for a review (called before deleting a review) */
  destroyLikesFromAReview(criticId: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/critic/${criticId}`);
  }

  unlikeReview(criticId: string | number, userId: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${criticId}/${userId}`);
  }

  getLikedReviewsByUser(userId: number | null, limit = 10, offset = 0): Observable<any> {
    return this.http.get(`${this.baseUrl}/user/${userId}`, {
      params: { limit: String(limit), offset: String(offset) },
    });
  }
}
