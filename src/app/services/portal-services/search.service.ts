import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { USER_ENDPOINTS } from '../../url_constants/urlConstants';
import { GoogleBooksResponse, GoogleBooksVolume } from '../../models/models';

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

@Injectable({ providedIn: 'root' })
export class SearchService {
  private readonly googleBooksUrl = environment.googleBooksApiUrl;
  private readonly apiKey = environment.googleBooksApiKey;

  private readonly bookCache = new Map<string, CacheEntry<GoogleBooksVolume>>();
  private readonly searchCache = new Map<string, CacheEntry<GoogleBooksResponse>>();

  constructor(private http: HttpClient) {}

  searchUsers(query: string): Observable<any> {
    return this.http.get<any>(`${USER_ENDPOINTS.SEARCH}?q=${encodeURIComponent(query)}`);
  }

  searchBooks(query: string): Observable<GoogleBooksResponse> {
    const cached = this.searchCache.get(query);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return of(cached.data);
    }
    const params = new HttpParams()
      .set('q', query)
      .set('key', this.apiKey)
      .set('maxResults', '35');
    return this.http.get<GoogleBooksResponse>(this.googleBooksUrl, { params }).pipe(
      tap(data => this.searchCache.set(query, { data, timestamp: Date.now() }))
    );
  }

  searchBookById(bookId: string): Observable<GoogleBooksVolume> {
    const cached = this.bookCache.get(bookId);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return of(cached.data);
    }
    const params = new HttpParams().set('key', this.apiKey);
    return this.http.get<GoogleBooksVolume>(`${this.googleBooksUrl}/${bookId}`, { params }).pipe(
      tap(data => this.bookCache.set(bookId, { data, timestamp: Date.now() }))
    );
  }

  searchLists(query: string): Observable<any> {
    return this.http.get<any>(`${environment.apiBaseUrl}/search/lists?q=${encodeURIComponent(query)}`);
  }
}
