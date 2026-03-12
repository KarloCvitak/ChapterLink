import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AuthModule } from './auth/auth.module';
import { AuthInterceptor } from './auth/auth-interceptor';
import { AuthenticationGuard } from './auth/auth.guard';

// Portal Components
import { FeedComponent } from './components/portal-components/feed/feed.component';
import { NavBarComponent } from './components/portal-components/nav-bar/nav-bar.component';
import { SearchResultsComponent } from './components/portal-components/search-results/search-results.component';
import { SearchBarComponent } from './components/portal-components/search-bar/search-bar.component';
import { ToastComponent } from './components/portal-components/toast/toast.component';
import { ConfirmDialogComponent } from './components/portal-components/confirm-dialog/confirm-dialog.component';

// User Components
import { BookDetailComponent } from './components/user-components/book-detail/book-detail.component';
import { ProfileComponent } from './components/user-components/profile/profile.component';
import { UserProfileInfoComponent } from './components/user-components/user-profile-info/user-profile-info.component';
import { CriticComponent } from './components/user-components/critic/critic.component';
import { CriticDetailsComponent } from './components/user-components/critic-details/critic-details.component';
import { CreatingListComponent } from './components/user-components/creating-list/creating-list.component';
import { CustomListsComponent } from './components/user-components/custom-lists/custom-lists.component';

// Admin Components
import { UserRoleDashboardComponent } from './components/admin-components/user-role-dashboard/user-role-dashboard.component';

// Third-party
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

// Angular Material
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';

@NgModule({
  declarations: [
    AppComponent,
    FeedComponent,
    NavBarComponent,
    SearchResultsComponent,
    SearchBarComponent,
    BookDetailComponent,
    ProfileComponent,
    UserProfileInfoComponent,
    CriticComponent,
    CriticDetailsComponent,
    CreatingListComponent,
    CustomListsComponent,
    UserRoleDashboardComponent,
    ToastComponent,
    ConfirmDialogComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    HttpClientModule,
    AuthModule,
    FontAwesomeModule,
    // Angular Material
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatSelectModule,
    MatToolbarModule,
    MatIconModule,
    MatSidenavModule,
  ],
  providers: [
    AuthenticationGuard,
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
