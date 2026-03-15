import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FOLLOWING_ENDPOINTS } from '../../url_constants/urlConstants';

@Injectable({ providedIn: 'root' })
export class FollowingService {
  constructor(private http: HttpClient) {}

  /** Returns reviews from all users the given user follows */
  getReviewsFromFollowedUsers(userId: number | null, limit = 20, offset = 0): Observable<any> {
    return this.http.get(`${FOLLOWING_ENDPOINTS.FOLLOWINGS}${userId}`, {
      params: { limit: String(limit), offset: String(offset) },
    });
  }

  followUser(followerId: number | null, followedId: number): Observable<any> {
    return this.http.post(FOLLOWING_ENDPOINTS.FOLLOWINGS, {
      follower_id: followerId,
      followed_id: followedId,
    });
  }

  unfollowUser(followerId: number | null, followedId: number): Observable<any> {
    return this.http.delete(FOLLOWING_ENDPOINTS.FOLLOWINGS, {
      body: { follower_id: followerId, followed_id: followedId },
    });
  }

  checkIfFollowing(followerId: number | null, followedId: number): Observable<any> {
    return this.http.get(`${FOLLOWING_ENDPOINTS.CHECK}${followerId}/${followedId}`);
  }

  getFollowers(userId: number | null): Observable<any> {
    return this.http.get(`${FOLLOWING_ENDPOINTS.FOLLOWERS}${userId}`);
  }

  getFollowing(userId: number | null): Observable<any> {
    return this.http.get(`${FOLLOWING_ENDPOINTS.FOLLOWING}${userId}`);
  }
}
