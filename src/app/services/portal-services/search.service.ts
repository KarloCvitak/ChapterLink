import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { USER_ENDPOINTS } from '../../url_constants/urlConstants';
import { GoogleBooksResponse, GoogleBooksVolume } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class SearchService {
  private readonly googleBooksUrl = environment.googleBooksApiUrl;
  private readonly apiKey = environment.googleBooksApiKey;

  constructor(private http: HttpClient) {}

  searchUsers(query: string): Observable<any> {
    return this.http.get<any>(`${USER_ENDPOINTS.SEARCH}?q=${encodeURIComponent(query)}`);
  }

  searchBooks(query: string): Observable<GoogleBooksResponse> {
    const params = new HttpParams()
      .set('q', query)
      .set('key', this.apiKey)
      .set('maxResults', '35');
    return this.http.get<GoogleBooksResponse>(this.googleBooksUrl, { params });
  }

  searchBookById(bookId: string): Observable<GoogleBooksVolume> {
    const params = new HttpParams().set('key', this.apiKey);
    return this.http.get<GoogleBooksVolume>(`${this.googleBooksUrl}/${bookId}`, { params });
  }

  searchLists(query: string): Observable<any> {
    return this.http.get<any>(`${environment.apiBaseUrl}/search/lists?q=${encodeURIComponent(query)}`);
  }
}
