import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AuthModule } from './auth/auth.module';
import { AuthInterceptor } from './auth/auth-interceptor';
import { ErrorInterceptor } from './auth/error.interceptor';
import { AuthenticationGuard } from './auth/auth.guard';
import { SharedModule } from './shared/shared.module';

// Portal Components
import { FeedComponent } from './components/portal-components/feed/feed.component';
import { NavBarComponent } from './components/portal-components/nav-bar/nav-bar.component';
import { SearchResultsComponent } from './components/portal-components/search-results/search-results.component';
import { SearchBarComponent } from './components/portal-components/search-bar/search-bar.component';
import { ToastComponent } from './components/portal-components/toast/toast.component';
import { ConfirmDialogComponent } from './components/portal-components/confirm-dialog/confirm-dialog.component';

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
    SharedModule,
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
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
