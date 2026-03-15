# ChapterLink — Architecture & Design Documentation

> **Stack:** Angular 17 · Angular Material 17 · Tailwind CSS 3 · RxJS 7 · TypeScript 5

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Folder Structure](#2-folder-structure)
3. [Architecture Diagram](#3-architecture-diagram)
4. [Module Architecture](#4-module-architecture)
5. [Routing](#5-routing)
6. [Services Layer](#6-services-layer)
7. [Models & Interfaces](#7-models--interfaces)
8. [Auth System](#8-auth-system)
9. [Admin Impersonation](#9-admin-impersonation)
10. [Components](#10-components)
11. [URL Constants](#11-url-constants)
12. [Pagination](#12-pagination)
13. [Design System](#13-design-system)
14. [Known Limitations & Future Work](#14-known-limitations--future-work)

---

## 1. Project Overview

ChapterLink is a social book-review platform. Users can:
- Browse and search books via the **Google Books API**
- Add books to their personal reading-status shelf (Currently Reading / Read / Want to Read)
- Write, edit, and delete **reviews** (called "critics" in the backend schema)
- **Like** reviews and see who liked them
- **Follow** other users to populate a personalised feed
- Create curated **custom book lists**
- (Admins) Manage user roles via the **User Role Dashboard**

---

## 2. Folder Structure

```
src/
├── environments/
│   ├── environment.ts          ← Development config (API URL, Google Books key)
│   └── environment.prod.ts     ← Production config (fill before deploying)
├── app/
│   ├── app.module.ts           ← Root module (no duplicates)
│   ├── app-routing.module.ts   ← Root routes (all guarded)
│   ├── app.component.ts        ← Root shell; hides nav on auth routes
│   │
│   ├── auth/                   ← Lazy-loaded auth feature module
│   │   ├── auth.module.ts
│   │   ├── auth-routing.module.ts
│   │   ├── auth.guard.ts       ← Functional guard (authGuard) + legacy class guard
│   │   ├── auth-interceptor.ts ← Attaches JWT; bypasses googleapis.com
│   │   ├── login/
│   │   └── register/
│   │
│   ├── auth-interfaces/
│   │   ├── AuthCredentials.ts
│   │   └── TokenPayload.ts
│   │
│   ├── components/
│   │   ├── portal-components/  ← App-wide (nav, feed, search)
│   │   │   ├── feed/
│   │   │   ├── nav-bar/        ← Layout shell with router-outlet
│   │   │   ├── search-bar/     ← Debounced inline search dropdown
│   │   │   └── search-results/ ← Full search results page
│   │   │
│   │   ├── user-components/    ← Per-user feature pages
│   │   │   ├── book-detail/
│   │   │   ├── critic/         ← Inline review section (child of book-detail)
│   │   │   ├── critic-details/ ← Full review page with comments
│   │   │   ├── creating-list/
│   │   │   ├── custom-lists/
│   │   │   ├── profile/
│   │   │   └── user-profile-info/
│   │   │
│   │   └── admin-components/
│   │       └── user-role-dashboard/
│   │
│   ├── models/
│   │   ├── models.ts           ← ALL domain interfaces (Review, Like, Comment, etc.)
│   │   └── UserBook.ts         ← Re-exports from models.ts (backward compat)
│   │
│   ├── services/
│   │   ├── auth-services/
│   │   │   ├── auth.service.ts
│   │   │   └── token.service.ts
│   │   ├── portal-services/
│   │   │   ├── book.service.ts
│   │   │   ├── comment.service.ts
│   │   │   ├── critic.service.ts
│   │   │   ├── custom-lists.service.ts
│   │   │   ├── following.service.ts
│   │   │   ├── like.service.ts
│   │   │   ├── search.service.ts
│   │   │   └── user-book.service.ts
│   │   └── user-services/
│   │       ├── role.service.ts
│   │       └── user.service.ts
│   │
│   ├── url_constants/
│   │   └── urlConstants.ts     ← All API endpoint constants (reads environment)
│   │
│   └── validators/
│       └── passwowrd-match.validator.ts  ← Note: filename typo; rename to password-match
│
├── styles.css                  ← Tailwind directives
└── custom-theme.scss           ← Angular Material theme (Indigo/Pink)
```

---

## 3. Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│                                                             │
│  ┌──────────┐   ┌─────────────────────────────────────┐    │
│  │ index.html│   │           Angular App               │    │
│  └──────────┘   │                                     │    │
│                 │  AppModule ──► AppRoutingModule      │    │
│                 │      │                               │    │
│                 │      ▼                               │    │
│                 │  NavBarComponent (layout shell)      │    │
│                 │  ├── SearchBarComponent              │    │
│                 │  └── <router-outlet>                 │    │
│                 │       ├── FeedComponent              │    │
│                 │       ├── ProfileComponent           │    │
│                 │       ├── BookDetailComponent        │    │
│                 │       │    └── CriticComponent       │    │
│                 │       ├── CriticDetailsComponent     │    │
│                 │       ├── SearchResultsComponent     │    │
│                 │       ├── CreatingListComponent      │    │
│                 │       ├── CustomListsComponent       │    │
│                 │       └── UserRoleDashboardComponent │    │
│                 │                                     │    │
│                 │  AuthModule (lazy) ──► /auth        │    │
│                 │  ├── LoginComponent                  │    │
│                 │  └── RegisterComponent               │    │
│                 └─────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
           │ HTTP (AuthInterceptor adds Bearer token)
           ▼
┌───────────────────────────────┐    ┌──────────────────────┐
│   Backend API (localhost:3000)│    │  Google Books API    │
│   /api/...                    │    │  googleapis.com      │
│   (JWT-protected)             │    │  (no token needed)   │
└───────────────────────────────┘    └──────────────────────┘
```

---

## 4. Module Architecture

### AppModule
- Declares all non-lazy components.
- Imports `AuthModule` (lazy-loaded via routing), `HttpClientModule`, `BrowserAnimationsModule`.
- Provides `AuthInterceptor` via `HTTP_INTERCEPTORS`.
- **No duplicate imports** (BrowserModule, ReactiveFormsModule each appear once).

### AuthModule (lazy-loaded at `/auth`)
- Declares `LoginComponent`, `RegisterComponent`.
- Loaded only when the user navigates to `/auth/**`.

---

## 5. Routing

| Path | Component | Guard |
|------|-----------|-------|
| `/` | FeedComponent | AuthenticationGuard |
| `/auth/login` | LoginComponent | — |
| `/auth/register` | RegisterComponent | — |
| `/search` | SearchResultsComponent | AuthenticationGuard |
| `/book/:id` | BookDetailComponent | AuthenticationGuard |
| `/profile` | → redirect `/profile/default` | — |
| `/profile/:id` | ProfileComponent | AuthenticationGuard |
| `/review/:id` | CriticDetailsComponent | AuthenticationGuard |
| `/create-list` | CreatingListComponent | AuthenticationGuard |
| `/custom-lists/:id` | CustomListsComponent | AuthenticationGuard |
| `/user-role-dashboard` | UserRoleDashboardComponent | AuthenticationGuard |

**Guard strategy:** `AuthenticationGuard` (class-based, kept for compatibility) delegates to
`TokenService.isLoggedIn()`, which now also validates token expiry. The modern `authGuard` functional
export is available for migration.

---

## 6. Services Layer

All services are `providedIn: 'root'` (tree-shakable singletons).

### auth-services

#### `AuthService`
| Method | Endpoint |
|--------|----------|
| `login(credentials)` | POST `/authenticate/login` |
| `register(credentials)` | POST `/authenticate/register` |

#### `TokenService`
Manages JWT in `localStorage`.

| Method | Description |
|--------|-------------|
| `getToken()` | Returns raw JWT string or null |
| `setToken(token)` | Stores JWT in localStorage |
| `clearTokens()` | Removes token + refreshToken |
| `parseToken(token)` | Base64-decodes JWT payload → `TokenPayload` |
| `isLoggedIn()` | Checks token presence **and expiry (`exp`)** |

> **Security note:** JWT in localStorage is vulnerable to XSS. Consider `httpOnly` cookies for production.

---

### portal-services

#### `SearchService`
Uses Google Books API key from `environment.googleBooksApiKey`. Key is NOT hardcoded in source.

| Method | Description |
|--------|-------------|
| `searchBooks(query)` | Google Books volumes search |
| `searchBookById(id)` | Single volume lookup |
| `searchUsers(query)` | Backend user search |
| `searchLists(query)` | Backend list search |

#### `BookService`
| Method | Description |
|--------|-------------|
| `getBookByGoogleId(id)` | Fetch book from backend by Google ID |
| `addBook(volume)` | Save a Google Books volume to backend |

Uses `toUserBook()` helper to transform raw API data — no transformation logic in the service.

#### `CriticService` (Reviews)
CRUD for reviews. Endpoint base: `/reviews`.

#### `CommentService`
CRUD for comments on reviews.

#### `LikeService`
| Method | Description |
|--------|-------------|
| `likeReview(criticId, userId)` | POST like |
| `unlikeReview(criticId, userId)` | DELETE like |
| `getLikesForReview(criticId)` | GET all likes for a review |
| `destroyLikesFromAReview(criticId)` | DELETE all likes (called before deleting review) |
| `getTopLikes()` | GET top-liked reviews |

> **Note:** The old method `destoryLikesFromAReview` (typo) has been renamed to `destroyLikesFromAReview`.

#### `FollowingService`
| Method | Description |
|--------|-------------|
| `getReviewsFromFollowedUsers(userId)` | GET feed reviews |
| `followUser(followerId, followedId)` | POST follow |
| `unfollowUser(followerId, followedId)` | DELETE follow |
| `checkIfFollowing(followerId, followedId)` | GET follow status |

> **Bug fixed:** Previously `FOLLOWING_ENDPOINTS.FOLLOWINGS` contained a double `/api/` prefix
> (`http://localhost:3000/api/api/followings/`), causing all following requests to 404.

#### `UserBookService`
Manages user ↔ book status relationships (Currently Reading=1, Read=2, Want to Read=3).

#### `CustomListsService`
CRUD for user-created book lists.

---

### user-services

#### `UserService`
| Method | Description |
|--------|-------------|
| `getUserById(id)` | GET user profile |
| `updateUsername(userId, username)` | PUT username |
| `getCurrentUserId()` | Decodes JWT to get current user ID |
| `checkUsernameEmail(username, email)` | Availability check during registration |

#### `RoleService`
Admin role management. All methods use `USER_ENDPOINTS.ROLES` base URL.

---

## 7. Models & Interfaces

All domain interfaces live in `src/app/models/models.ts`.

### Core Interfaces

```typescript
interface UserBook { google_books_id, title, authors, cover_image, published_date }
interface GoogleBooksVolume { id, volumeInfo: GoogleBooksVolumeInfo }
interface AppUser { user_id, username, email }
interface Review { critic_id, user_id, google_books_id, rating, review_text, created_at, User, Book }
interface Like { like_id, critic_id, user_id, created_at, User }
interface Comment { comment_id, critic_id, user_id, comment_text, created_at, User }
interface CustomList { list_id, user_id, title, description? }
interface ReviewLikeState { count, hasLiked, users: LikeUser[] }
```

### Helper Functions

```typescript
// Transforms a Google Books API volume into a UserBook payload for the backend
function toUserBook(volume: GoogleBooksVolume): UserBook
```

> **Why `ReviewLikeState`?** Previously each component maintained three separate maps
> (`likesCountMap`, `userLikesMap`, `likesUserMap`) for the same data. `ReviewLikeState` unifies
> them into a single `likeState: Record<number, ReviewLikeState>` per component.

---

## 8. Auth System

### Flow

```
User submits login form
  → AuthService.login() → POST /authenticate/login
  → Backend returns { token: "..." }
  → TokenService.setToken(token) → localStorage
  → Router navigates to '/'

Every HTTP request (except googleapis.com)
  → AuthInterceptor clones request
  → Sets Authorization: Bearer <token>

AuthenticationGuard
  → TokenService.isLoggedIn()
    → Checks localStorage for token
    → Decodes JWT payload
    → Validates exp (expiry timestamp)
  → If valid: allow navigation
  → If invalid/expired: clearTokens() + redirect to /auth/login
```

### AuthInterceptor

Skips token injection for `googleapis.com` requests (Google Books API does not accept Bearer tokens;
it uses an API key in query params instead).

### Functional Guard (modern pattern)

```typescript
// auth.guard.ts — preferred for new routes
export const authGuard: CanActivateFn = () => {
  const tokenService = inject(TokenService);
  const router = inject(Router);
  return tokenService.isLoggedIn() || router.createUrlTree(['/auth/login']);
};
```

---

## 9. Admin Impersonation

Admins can log in as any non-admin user without knowing their password. All subsequent requests are made with the target user's JWT, so the experience is identical to that user's real session.

### Flow

```
  → POST /api/authenticate/impersonate  { target_user_id }
  → Backend verifies caller has Admin role (from JWT claim)
  → Backend issues a new 2-hour JWT for the target user
      payload: { id, email, roles, impersonatedBy: adminId }
  → Frontend: TokenService.startImpersonation(token, username)
      → stashes current admin token under localStorage key "admin_token"
      → stashes target username under "impersonated_username"
      → sets the impersonation token as the active "token"
  → Router navigates to /  (feed, now as the target user)
  → AppComponent renders the impersonation banner

Admin clicks "Exit" in the banner
  → TokenService.exitImpersonation()
      → restores "admin_token" as the active "token"
      → removes "admin_token" and "impersonated_username"
  → Router navigates back to /user-role-dashboard
```

### Backend endpoint

`POST /api/authenticate/impersonate` — protected by `verifyToken`.

| Field | Type | Description |
|-------|------|-------------|
| `target_user_id` | `number` (body) | ID of the user to impersonate |

Response: `{ status: "OK", token: "...", username: "..." }`

The issued token is a standard JWT but with an extra `impersonatedBy: adminId` claim. It has a **2-hour expiry** (shorter than the normal 24-hour session).

The endpoint returns 403 if the caller is not an Admin, and 404 if the target user does not exist.

### Frontend storage layout during impersonation

| localStorage key | Value |
|-----------------|-------|
| `token` | Impersonation JWT (target user) |
| `admin_token` | Original admin JWT (stashed) |
| `impersonated_username` | Target user's username (for banner display) |

On `clearTokens()` (logout), all three keys are removed so the admin cannot be stranded in a broken state after session expiry.

### UI

A persistent dark green banner sits above the top bar when `TokenService.isImpersonating()` returns true:

> **⇄ Viewing as username** — all actions are performed as this user &nbsp;&nbsp; [ Exit ]

The **Login As** button appears in the Admin Dashboard action column for every user except the currently logged-in admin. It is styled in sage green to distinguish it from the grant/revoke role buttons.

### Security notes

- The impersonation endpoint checks the `roles` array in the caller's JWT — no extra DB lookup needed.
- Impersonation tokens are short-lived (2h) and carry the `impersonatedBy` claim, making it possible to audit impersonated actions server-side if a logging middleware is added later.
- Admins cannot impersonate themselves (button is hidden for `user.user_id === currentUserId`).

---

## 10. Components

### NavBarComponent
- Layout shell: fixed left sidebar + main content area with `<router-outlet>`.
- Uses `<app-search-bar>` in the top bar (replaces disconnected placeholder input).
- `userId` from `UserService.getCurrentUserId()` — used to build the profile link.

### SearchBarComponent
- Debounced search (300ms) via `Subject<string>` + `debounceTime`.
- Searches books, users, and lists in parallel on each debounced emission.
- **No `console.log` calls.**
- **No subscribe-inside-subscribe** — `performSearch` now subscribes directly without nesting.
- Closes dropdown on blur with a 200ms delay to allow click events to register.

### FeedComponent
- Loads reviews from followed users via `FollowingService`.
- Per-review like state managed via `likeState: Record<number, ReviewLikeState>`.
- `canEditOrDelete(review)` correctly checks `review.user_id === currentUserId || isAdmin`.
  *(Previously checked `userRoles.includes('Admin')` on an array that was never populated.)*

### ProfileComponent
- Shows books by status (filter tabs), reviews, and custom lists for a given user.
- Same `likeState` pattern as FeedComponent.
- Uses `destroyLikesFromAReview()` (fixed typo) before deleting a review.

### BookDetailComponent
- Loads a book from Google Books by route param `id`.
- Hosts `<app-critic [bookId]="bookId">` for the inline review section.
- Reading status toggle (add/remove).

### CriticComponent (inline review section)
- Child of BookDetailComponent, receives `@Input() bookId`.
- Displays and manages reviews for the current book.
- Inline edit mode per review entry.

### CriticDetailsComponent
- Full-page review view with comments.
- **Bug fixed:** Previously called `this.loadBookDetails(this.review.Book.google_books_id)` in
  `ngOnInit` before `review` was loaded (null crash). Now `loadBookDetails` is called only inside
  the `loadReviewDetails` success callback.
- Shared `sortByDate<T>()` private helper used for both comments and reviews.

### UserProfileInfoComponent
- Displays user avatar (initials), follower count, follow/unfollow buttons.
- Username edit functionality.

### UserRoleDashboardComponent
- Admin-only view; lists all users with their roles.
- Role add/remove via `RoleService`.

---

## 11. URL Constants

`src/app/url_constants/urlConstants.ts` is the **single source of truth** for all API endpoints.
It imports `environment.apiBaseUrl` so endpoints are environment-aware.

| Constant | Base Path |
|----------|-----------|
| `AUTH_ENDPOINTS` | `/authenticate/*` |
| `BOOK_ENDPOINTS` | `/books/*` |
| `COMMENTS_ENDPOINTS` | `/comments/*`, `/critics/*` |
| `FOLLOWING_ENDPOINTS` | `/followings/*` |
| `REVIEW_ENDPOINTS` | `/reviews` |
| `USER_ENDPOINTS` | `/users`, `/user-roles`, `/search/users` |
| `LIST_ENDPOINTS` | `/lists` |
| `USER_BOOK_ENDPOINTS` | `/user_book` |
| `LIKE_ENDPOINTS` | `/likes` |

---

## 12. Pagination

### Strategy

All paginated endpoints use **offset pagination** via `?limit=N&offset=N` query parameters. The response always includes a `total` field (the full unfiltered count) alongside the page of results, so the frontend can determine whether more data exists without a separate count request.
how
```
GET /api/reviews/user/42?limit=10&offset=0
→ { status: "OK", reviews: [...], total: 47 }
```

The frontend uses a **"Load more"** button pattern (append-on-demand) rather than numbered pages. This avoids the complexity of maintaining a current page number and naturally handles cases where new items are inserted between loads.

### Paginated Endpoints

| Endpoint | Default limit | Max limit | Notes |
|----------|--------------|-----------|-------|
| `GET /reviews/user/:userId` | 10 | 50 | Profile → Reviews tab |
| `GET /followings/:userId` | 20 | 50 | Feed → Following tab |
| `GET /likes/user/:userId` | 10 | 50 | Profile → Liked tab |
| `GET /user_book/user/:userId/status/:statusId` | 12 | 100 | Profile → Shelf tabs |

Endpoints **not** paginated (results are naturally bounded):
- `GET /reviews/trending` — always returns top 10 scored results
- `GET /reviews/discover` — always returns top 20 scored results
- `GET /followings/followers/:id` and `GET /followings/following/:id` — small social graphs, returned in full
- `GET /likes/critic/:id` — used only for the like tooltip; small enough to keep unbounded
- Search endpoints — hardcoded limits (books: 20, users: 10, lists: 20) are sufficient

### Frontend Pattern

Each paginated list tracks three pieces of state:

```typescript
items: T[] = [];         // accumulated results
itemsTotal = 0;          // total count from backend
itemsOffset = 0;         // how many have been loaded so far
isLoadingMore = false;   // prevents double-clicks

get hasMore(): boolean { return this.items.length < this.itemsTotal; }
```

On initial load, `offset=0` and `items` is replaced. On "Load more", results are **appended** to the existing array and `offset` is advanced by the number of items received.

**Polling (FeedComponent):** The background poll that checks for new reviews previously fetched the entire feed just to compare counts. It now requests `limit=1&offset=0` and compares `total` against the last known total — a single-row DB query instead of loading all reviews.

### Service Method Signatures

All four affected service methods accept optional `limit` and `offset` parameters that default to the backend defaults, so existing call sites that don't need pagination require no changes:

```typescript
// critic.service.ts
getCriticsByUserId(userId: number, limit = 10, offset = 0): Observable<any>

// following.service.ts
getReviewsFromFollowedUsers(userId: number | null, limit = 20, offset = 0): Observable<any>

// like.service.ts
getLikedReviewsByUser(userId: number | null, limit = 10, offset = 0): Observable<any>

// user-book.service.ts
getBooksByStatus(userId: number | null, statusId: number | null, limit = 12, offset = 0): Observable<any>
```

### UI

The "Load more" button is rendered from a shared global style (`.load-more` in `styles.css`) and appears below each list only when `hasMore` is true. It is disabled while `isLoadingMore` is true and shows "Loading…" text during the in-flight request.

---

## 13. Design System


### Color Palette
| Token | Value | Usage |
|-------|-------|-------|
| Primary | `#1da1f2` (indigo-ish blue) | Brand, active nav, links |
| Accent | Pink | Secondary actions |
| Warn | Red | Destructive actions, logout |
| Background | `#ffffff` / `#f8fafc` | Surfaces |
| Border | `#e1e8ed` | Dividers, card edges |
| Text Primary | `#0f1419` | Headings |
| Text Secondary | `#657786` | Timestamps, meta |

### Typography
| Role | Font | Weight | Size |
|------|------|--------|------|
| Brand | Pacifico | 400 | 20px |
| Body | Roboto | 400 | 14–16px |
| Heading | Roboto Condensed | 700 | 20–28px |
| UI | Inter | 400–500 | 14px |

### Component Conventions
- **Avatars:** 2-letter initials in a circular `bg-blue-500` container.
- **Star ratings:** Inline SVG stars, filled yellow (`text-yellow-500`) vs unfilled (`text-gray-300`).
- **Cards:** `bg-white`, `rounded-lg`, `shadow-lg`, `p-6`.
- **Buttons:** Angular Material `mat-button`; destructive = `bg-red-500`; edit = `bg-yellow-400`.
- **Forms:** Angular Material `mat-form-field` with `appearance="outline"`.

### Layout
- Fixed left sidebar (250px wide) + scrollable main content area.
- Top search bar fixed to the top-right of the main area.
- Page content has `padding-top: 80px` to clear the search bar.
- Responsive tweaks via Tailwind utility classes.

---
