import { Component, OnInit } from '@angular/core';
import { ConfirmDialogService, ConfirmDialogData } from '../../../services/confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: false,
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.css']
})
export class ConfirmDialogComponent implements OnInit {
  data: ConfirmDialogData | null = null;

  constructor(private confirmService: ConfirmDialogService) {}

  ngOnInit(): void {
    this.confirmService.dialog$.subscribe(d => this.data = d);
  }

  confirm(): void { this.data?.resolve(true); }
  cancel(): void  { this.data?.resolve(false); }
}
