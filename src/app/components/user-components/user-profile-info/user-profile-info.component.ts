import { Component, Input, OnInit } from '@angular/core';
import { UserService } from '../../../services/user-services/user.service';
import { ActivatedRoute } from '@angular/router';
import {FollowingService} from "../../../services/portal-services/following.service";
import { getAvatarColor } from '../../../utils/avatar-color';

@Component({
  selector: 'app-user-profile-info',
  standalone: false,
  templateUrl: './user-profile-info.component.html',
  styleUrls: ['./user-profile-info.component.css']
})
export class UserProfileInfoComponent implements OnInit {


  @Input() userId: number = 1;
  user: any = {};
  isFollowing: boolean = false;
  currentUserId: number | null = 1;
  isOwnProfile: boolean = false;
  followAnim = '';
  getAvatarColor = getAvatarColor;

  constructor(private userService: UserService,
              private route: ActivatedRoute,
              private followService: FollowingService) {}

  ngOnInit(): void {
    this.currentUserId = this.userService.getCurrentUserId();
    this.route.params.subscribe(params => {
      this.userId = params['id'];
      this.isOwnProfile = this.userId == this.currentUserId;
      this.getUserProfile();
      this.checkIfFollowing();
    });
  }

  getUserProfile(): void {
    this.userService.getUserById(this.userId).subscribe(response => {
      if (response.status === 'OK') {
        this.user = response.user;
      } else {
        console.error('Error fetching user profile:', response);
      }
    }, error => {
      console.error('HTTP error fetching user profile:', error);
    });
  }

  checkIfFollowing(): void {
    this.followService.checkIfFollowing(this.currentUserId, this.userId).subscribe(response => {
      this.isFollowing = response.isFollowing;
    });
  }

  follow(): void {
    this.followService.followUser(this.currentUserId, this.userId).subscribe(() => {
      this.isFollowing = true;
      this.user.followersCount = (this.user.followersCount || 0) + 1;
      this.followAnim = 'upi__follow-btn--pulse';
      setTimeout(() => this.followAnim = '', 400);
    });
  }

  unfollow(): void {
    this.followService.unfollowUser(this.currentUserId, this.userId).subscribe(() => {
      this.isFollowing = false;
      this.user.followersCount = (this.user.followersCount || 1) - 1;
      this.followAnim = 'upi__follow-btn--shake';
      setTimeout(() => this.followAnim = '', 400);
    });
  }

  getUserInitials(username: string | null): string {
    if (username) {
      return username.slice(0, 2).toUpperCase();
    }
    return 'NA';  // Default value if username is null or empty
  }

}
