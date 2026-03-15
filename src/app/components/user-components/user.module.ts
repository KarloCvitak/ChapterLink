import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';

import { SharedModule } from '../../shared/shared.module';
import { UserRoutingModule } from './user-routing.module';

import { BookDetailComponent } from './book-detail/book-detail.component';
import { ProfileComponent } from './profile/profile.component';
import { UserProfileInfoComponent } from './user-profile-info/user-profile-info.component';
import { CriticComponent } from './critic/critic.component';
import { CriticDetailsComponent } from './critic-details/critic-details.component';
import { CreatingListComponent } from './creating-list/creating-list.component';
import { CustomListsComponent } from './custom-lists/custom-lists.component';
import { SettingsComponent } from './settings/settings.component';

@NgModule({
  declarations: [
    BookDetailComponent,
    ProfileComponent,
    UserProfileInfoComponent,
    CriticComponent,
    CriticDetailsComponent,
    CreatingListComponent,
    CustomListsComponent,
    SettingsComponent,
  ],
  imports: [
    SharedModule,
    UserRoutingModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatSelectModule,
  ],
})
export class UserModule {}
