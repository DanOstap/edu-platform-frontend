# Faculty Academic Portal (`edu-platform-frontend`)

React 18 + Vite frontend for the **Faculty** academic platform, connected to the **WARP_Project** ASP.NET Core 9 + PostgreSQL backend.

## Features

- **Overview & Directory (`/directory`)** — Browse, filter, search (`GET /Teachers/search/{target}`, `GET /Students/search/{target}`), edit (`PUT`), and delete (`DELETE`) faculty teachers and students in table or card views.
- **Subjects & Enrollment (`/subjects`)** — Course catalog with instructor rosters, student enrollment toggles, and new subject creation.
- **Lecture Notes & Discussions (`/subjects/:id/notes`)** — Publish and delete lecture notes (`POST /Notes`, `DELETE /Notes/{id}`), filter by date (`GET /Notes/by-date/{date}`), post student comments (`POST /Comments`), and automatically track student article views (`POST /Reports/articles/{noteId}/view`).
- **PDF Reports** — One-click **Export PDF Report** (`GET /api/Reports/faculty-pdf`) powered by QuestPDF on `WARP_Project`.
- **Automatic Demo Fallback** — Falls back cleanly to a seeded local dataset when `WARP_Project` is offline.

## Backend Proxy Configuration

`vite.config.js` proxies `/api/*` requests from `http://127.0.0.1:5173` to `WARP_Project` (`http://localhost:5057` by default, overrideable with `VITE_BACKEND_TARGET`):

```js
proxy: {
  '/api': {
    target: process.env.VITE_BACKEND_TARGET || 'http://localhost:5057',
    changeOrigin: true,
    secure: false,
    rewrite: (path) => path.replace(/^\/api/, ''),
  },
}
```

## Commands

```bash
# Install dependencies
npm install

# Start Vite dev server on http://127.0.0.1:5173
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```
