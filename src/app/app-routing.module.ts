import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthenticationGuard } from './auth/auth.guard';
import { FeedComponent } from './components/portal-components/feed/feed.component';
import { SearchResultsComponent } from './components/portal-components/search-results/search-results.component';
import { UserRoleDashboardComponent } from './components/admin-components/user-role-dashboard/user-role-dashboard.component';

const routes: Routes = [
  { path: '',       component: FeedComponent,             canActivate: [AuthenticationGuard], pathMatch: 'full', data: { title: 'Feed' } },
  { path: 'auth',   loadChildren: () => import('./auth/auth.module').then((m) => m.AuthModule) },
  { path: 'search', component: SearchResultsComponent,    canActivate: [AuthenticationGuard], data: { title: 'Search' } },
  { path: 'user-role-dashboard', component: UserRoleDashboardComponent, canActivate: [AuthenticationGuard], data: { title: 'Admin' } },
  // Lazy-loaded user feature module — handles /profile, /book, /review, /settings, etc.
  { path: '',       loadChildren: () => import('./components/user-components/user.module').then((m) => m.UserModule) },
  { path: '**',     redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
