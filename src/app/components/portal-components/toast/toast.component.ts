import { Component, OnInit } from '@angular/core';
import { Toast, ToastService } from '../../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: false,
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css']
})
export class ToastComponent implements OnInit {
  toasts: Toast[] = [];

  constructor(private toastService: ToastService) {}

  ngOnInit(): void {
    this.toastService.toasts$.subscribe(t => this.toasts = t);
  }

  dismiss(id: number): void { this.toastService.dismiss(id); }

  getIcon(type: string): string {
    return ({ success: 'check_circle', error: 'error', info: 'info' } as any)[type] ?? 'info';
  }

  trackById(_: number, t: Toast): number { return t.id; }
}
