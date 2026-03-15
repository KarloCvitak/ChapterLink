import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { USER_BOOK_ENDPOINTS } from '../../url_constants/urlConstants';
import { GoogleBooksVolume, toUserBook } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class UserBookService {
  private readonly baseUrl = USER_BOOK_ENDPOINTS.BASE;
  private readonly favoriteUrl = USER_BOOK_ENDPOINTS.FAVORITE;

  constructor(private http: HttpClient) {}

  updateBookStatus(bookId: number, statusId: number): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${bookId}`, { status_id: statusId });
  }

  addBookToUserStatus(userId: number | null, bookData: GoogleBooksVolume, statusId: number): Observable<any> {
    const payload = {
      ...toUserBook(bookData),
      user_id: userId,
      status_id: statusId,
    };
    return this.http.post(this.baseUrl, payload);
  }

  getBookStatus(userId: number, googleBooksId: string): Observable<any> {
    const params = new HttpParams()
      .set('user_id', userId)
      .set('google_books_id', googleBooksId);
    return this.http.get<any>(`${this.baseUrl}/status`, { params });
  }

  getBooksByStatus(userId: number | null, statusId: number | null, limit = 12, offset = 0): Observable<any> {
    return this.http.get(`${this.baseUrl}/user/${userId}/status/${statusId}`, {
      params: { limit: String(limit), offset: String(offset) },
    });
  }

  removeBookStatus(userId: number, bookId: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${userId}/${bookId}/status`);
  }

  getFavoriteStatus(userId: number, googleBooksId: string): Observable<any> {
    const params = new HttpParams()
      .set('user_id', userId)
      .set('google_books_id', googleBooksId);
    return this.http.get<any>(this.favoriteUrl, { params });
  }

  addFavorite(userId: number | null, bookData: GoogleBooksVolume): Observable<any> {
    return this.addBookToUserStatus(userId, bookData, 4);
  }

  removeFavorite(userId: number, googleBooksId: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${userId}/${googleBooksId}/favorite`);
  }
}
