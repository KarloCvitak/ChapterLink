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

  /** GET /api/lists_book/list/:listId */
  getAllBooksFromTheList(listId: number): Observable<any> {
    return this.http.get<any>(`${this.listBookUrl}/list/${listId}`);
  }

  deleteList(listId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${listId}`);
  }
}
