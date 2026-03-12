import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BOOK_ENDPOINTS } from '../../url_constants/urlConstants';
import { GoogleBooksVolume, toUserBook } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class BookService {
  constructor(private http: HttpClient) {}

  getBookByGoogleId(googleBooksId: string): Observable<any> {
    return this.http.get(`${BOOK_ENDPOINTS.GOOGLE}${googleBooksId}`);
  }

  addBook(bookData: GoogleBooksVolume): Observable<any> {
    return this.http.post(BOOK_ENDPOINTS.BOOK, toUserBook(bookData));
  }
}
