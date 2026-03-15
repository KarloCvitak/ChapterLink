import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { REVIEW_ENDPOINTS } from '../../url_constants/urlConstants';
import { Review } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class CriticService {
  private readonly baseUrl = REVIEW_ENDPOINTS.BASE;

  constructor(private http: HttpClient) {}

  getCriticsForBook(bookId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/book/${bookId}`);
  }

  getCriticsByUserId(userId: number, limit = 10, offset = 0): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/user/${userId}`, {
      params: { limit: String(limit), offset: String(offset) },
    });
  }

  getCriticsForBookByGoogleID(googleBookId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/googleBooks/${googleBookId}`);
  }

  getCriticById(criticId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${criticId}`);
  }

  addCritic(criticData: Partial<Review>): Observable<any> {
    return this.http.post<any>(this.baseUrl, criticData);
  }

  updateCritic(criticId: number, criticData: Partial<Review>): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${criticId}`, criticData);
  }

  deleteCritic(criticId: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${criticId}`);
  }

  getTrendingReviews(): Observable<any> {
    return this.http.get<any>(REVIEW_ENDPOINTS.TRENDING);
  }

  getDiscoverReviews(userId: number): Observable<any> {
    return this.http.get<any>(`${REVIEW_ENDPOINTS.DISCOVER}?userId=${userId}`);
  }
}
