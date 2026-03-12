import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../services/user-services/user.service';

@Component({
  selector: 'app-nav-bar',
  templateUrl: './nav-bar.component.html',
  styleUrls: ['./nav-bar.component.css'],
})
export class NavBarComponent implements OnInit {
  userId: number | null = null;

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.userId = this.userService.getCurrentUserId();
  }
}
