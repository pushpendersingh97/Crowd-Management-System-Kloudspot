# Crowd Management System

React + TypeScript frontend for the Kloudspot Crowd Management System. It has three screens: **Login**, **Overview dashboard** (live occupancy, footfall, dwell time, occupancy and demographics charts) and **Crowd Entries** (a paginated entry/exit table). All data comes from the backend REST APIs and Socket.IO.

**Stack:** Vite · React 19 · TypeScript · Tailwind CSS v4 · React Router · TanStack Query · Recharts · socket.io-client

## Getting started

```bash
npm install
cp .env.example .env    # optional – defaults to the hiring-dev backend
npm run dev             # http://localhost:5173
npm run build           # type-check + production build into dist/
npm run lint
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `https://hiring-dev.internal.kloudspot.com` | REST + Socket.IO origin |

API contract: Swagger at `<VITE_API_BASE_URL>/api-docs/`.

## How it works

- **Auth:** `POST /api/auth/login` returns `{ token }`. The token is kept in `sessionStorage` and sent as `Authorization: Bearer`. Any 401 logs you out. Every route except `/login` is protected. Tokens and request bodies are never logged.
- **Site and day:** sites come from `GET /api/sites`. "Today" runs from local midnight in the **site's timezone** up to now. The date picker lets you look at past days. Comparisons such as "x% more than yesterday" use the same elapsed window on the previous day.
- **Dashboard:**
  - Footfall comes from `/analytics/footfall` and dwell time from `/analytics/dwell`.
  - The hourly occupancy chart uses `/analytics/occupancy`, and the donut and male/female chart use `/analytics/demographics`.
  - Live occupancy comes from the socket. Until the first socket value arrives, it falls back to the latest hourly bucket.
- **Crowd Entries:** `/analytics/entry-exit` with server-side `pageNumber`/`pageSize`. The previous page stays on screen while the next one loads.
- **Realtime:** Socket.IO connects to the API origin with the JWT. The event names aren't documented, so events matching `/occup/i` update live occupancy (summed per site when they are zone-level) and events matching `/alert/i` go to the alerts bell. In dev, every event is logged to the console as `[socket]`.
- **Refresh:** results are cached. Today's window moves forward every 5 minutes, and past days are cached indefinitely. Live changes come through the socket, not polling.

## Notes on the staging backend

- Analytics responses are slow: about 5–50 seconds per call for a day that has data, and multi-week ranges time out at the gateway. Each card therefore loads on its own with a skeleton. Today's simulator data was empty during development; **30 Oct 2026** (Dubai Mall) has data.
- The test accounts can't call `/api/sim/start` (403), so no live socket events were seen during development.
- To use the photographic login background from the design, drop it in as `public/login-bg.jpg`. Until then a dark gradient is shown.

## Deploy

The app is a static SPA: build it with `npm run build` and serve `dist/`.

- **Netlify:** build command `npm run build`, publish directory `dist`. `public/_redirects` handles client-side routes.
- **Vercel:** `vercel.json` rewrites every path to `index.html`.
- **Other static hosts:** configure a fallback to `index.html` so deep links like `/entries` work.
