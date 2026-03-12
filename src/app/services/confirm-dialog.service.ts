import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface ConfirmDialogData {
  message: string;
  confirmLabel?: string;
  isDanger?: boolean;
  resolve: (value: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  private dialogSubject = new Subject<ConfirmDialogData | null>();
  dialog$ = this.dialogSubject.asObservable();

  confirm(message: string, confirmLabel = 'Delete', isDanger = true): Observable<boolean> {
    return new Observable(observer => {
      this.dialogSubject.next({
        message,
        confirmLabel,
        isDanger,
        resolve: (value: boolean) => {
          observer.next(value);
          observer.complete();
          this.dialogSubject.next(null);
        }
      });
    });
  }
}
