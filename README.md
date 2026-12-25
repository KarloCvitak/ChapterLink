# ChapterLink

A social book-review platform where readers can track their reading, write reviews, follow other readers, and curate custom book lists.

## Tech Stack

**Frontend (this repo)**
- Angular 22 (NgModule-based)
- Angular Material 22
- Tailwind CSS 3
- RxJS 7 / TypeScript 5

**Backend** ([Chapterlink_Server](../Chapterlink_Server))
- Node.js / Express.js
- Sequelize ORM
- MySQL
- JWT authentication

**External APIs**
- [Google Books API](https://developers.google.com/books) — book search and metadata

---

## Prerequisites

- Node.js 22.22.3+, 24.15.0+, or 26+
- MySQL database (for the backend)
- Google Books API key

---

## Getting Started

### 1. Clone & install

```bash
git clone <repo-url>
cd ChapterLink
npm install
```

### 2. Configure environment

Copy the example file to create your local development config:

```bash
cp src/environments/environment.example.ts src/environments/environment.ts
```

Set your Google Books API key in `environment.ts`. Environment files are
gitignored; do not commit real API keys.

### 3. Start the backend

Follow the setup instructions in the [Chapterlink_Server](../Chapterlink_Server) repo, then start it on port 3000.

### 4. Run the dev server

```bash
npm start
```

Navigate to `http://localhost:4200/`. The app reloads automatically on file changes.
The project uses its local Angular CLI, so a global `ng` installation is not needed.

---

## Features

- **Feed** — reviews from users you follow, with live polling for new content
- **Book search** — debounced search via Google Books API with instant dropdown results
- **Reading shelf** — track books as Currently Reading, Read, or Want to Read
- **Reviews** — write, edit, delete, and like reviews; view full review pages with comments
- **Profiles** — user profiles with reading stats, cover mosaic, custom lists, and followers/following
- **Social** — follow/unfollow users, see follower counts, browse connections
- **Custom lists** — create and share curated book lists
- **Admin dashboard** — manage user roles (admin-only)
- **Dark mode** — toggle with persistence via localStorage
- **Responsive layout** — compact top navbar, works on mobile

---

## Project Structure

```
src/
├── environments/           # Dev and prod config (API URL, Google Books key)
├── app/
│   ├── auth/               # Lazy-loaded login & register module
│   ├── components/
│   │   ├── portal-components/   # App-wide: nav-bar, feed, search-bar, search-results, toast, confirm-dialog
│   │   ├── user-components/     # Feature pages: profile, book-detail, critic, critic-details, custom-lists
│   │   └── admin-components/    # user-role-dashboard
│   ├── models/             # All domain interfaces (Review, Like, Comment, etc.)
│   ├── services/           # HTTP services grouped by domain
│   ├── url_constants/      # Single source of truth for all API endpoints
│   └── utils/              # Shared utilities (confetti, etc.)
├── styles.css              # Global styles + CSS custom properties (light & dark theme)
└── custom-theme.scss       # Angular Material theme
```

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start dev server at `http://localhost:4200` |
| `npm run build` | Production build to `dist/` |
| `npm test` | Run unit tests via Karma |
| `npx ng generate component <name>` | Scaffold a new component |

---

## Authentication

- JWT stored in `localStorage`, attached to every request via `AuthInterceptor`
- Token expiry validated on each route activation
- Google Books API requests bypass the interceptor (uses API key in query params instead)

> **Security note:** JWT in localStorage is XSS-vulnerable. For production, migrate to `httpOnly` cookies.

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `apiBaseUrl` | Backend base URL (e.g. `http://localhost:3000/api`) |
| `googleBooksApiKey` | Google Books API key |

Do not commit real API keys. Use CI/CD environment injection or a server-side proxy for production.

---

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed documentation covering module architecture, routing, services, models, design system, and known limitations.
