import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthenticationGuard } from '../../auth/auth.guard';

import { BookDetailComponent } from './book-detail/book-detail.component';
import { ProfileComponent } from './profile/profile.component';
import { CriticDetailsComponent } from './critic-details/critic-details.component';
import { CreatingListComponent } from './creating-list/creating-list.component';
import { CustomListsComponent } from './custom-lists/custom-lists.component';
import { SettingsComponent } from './settings/settings.component';
import { profileRedirectGuard } from '../../auth/profile-redirect.guard';

const routes: Routes = [
  { path: 'book/:id',        component: BookDetailComponent,    canActivate: [AuthenticationGuard], data: { title: 'Book' } },
  { path: 'profile',         canActivate: [profileRedirectGuard], component: ProfileComponent },
  { path: 'profile/:id',     component: ProfileComponent,       canActivate: [AuthenticationGuard], data: { title: 'Profile' } },
  { path: 'review/:id',      component: CriticDetailsComponent, canActivate: [AuthenticationGuard], data: { title: 'Review' } },
  { path: 'create-list',     component: CreatingListComponent,  canActivate: [AuthenticationGuard], data: { title: 'New List' } },
  { path: 'custom-lists/:id',component: CustomListsComponent,   canActivate: [AuthenticationGuard], data: { title: 'List' } },
  { path: 'settings',        component: SettingsComponent,      canActivate: [AuthenticationGuard], data: { title: 'Settings' } },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UserRoutingModule {}
