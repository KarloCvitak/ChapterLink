import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LIST_ENDPOINTS, LIST_BOOK_ENDPOINTS } from '../../url_constants/urlConstants';

@Injectable({ providedIn: 'root' })
export class CustomListsService {
  private readonly baseUrl = LIST_ENDPOINTS.BASE;
  private readonly listBookUrl = LIST_BOOK_ENDPOINTS.BASE;

  constructor(private http: HttpClient) {}

  /** GET /api/lists/user/:userId */
  getAllListsFromAUser(userId: number | null): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/user/${userId}`);
  }

  /** GET /api/lists/:id — returns list with nested BookLists + Books */
  getListById(listId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${listId}`);
  }

  /** POST /api/lists */
  createList(userId: number | null, title: string, description: string): Observable<any> {
    return this.http.post<any>(this.baseUrl, { user_id: userId, title, description });
  }

  /** POST /api/lists_book — adds a book (by book_id) to a list */
  addBookToList(listId: number, bookId: number, description: string): Observable<any> {
    return this.http.post<any>(this.listBookUrl, { list_id: listId, book_id: bookId, description });
  }

  deleteList(listId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${listId}`);
  }
}
