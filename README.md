# Lead Distribution Platform — Frontend

Next.js (App Router) + TypeScript. Public lead form + admin console. This is the
**only** publicly exposed service (port 8205 on the VPS); it talks to the backend
internally over `127.0.0.1:8021`.

## Requirements
- Node.js 20.x (>= 18.18)
- The backend running and reachable at `BACKEND_URL`

## Setup (local)
```bash
cp .env.example .env.local   # set BACKEND_URL, INTERNAL_API_KEY, COOKIE_SECURE
npm ci
npm run dev                  # http://localhost:3000
```

## Environment variables
| Var | Purpose |
|-----|---------|
| `BACKEND_URL` | Internal backend address (server-side only, never sent to the browser). |
| `INTERNAL_API_KEY` | Shared secret sent to the backend's internal submit route. Must match the backend. |
| `COOKIE_SECURE` | `false` on the plain-HTTP VPS. A `Secure` cookie is dropped over HTTP and login would fail. Set `true` only behind real HTTPS. |

## Auth flow (why it works on plain HTTP)
The browser only ever reaches this frontend. Login is handled here:
1. Browser POSTs credentials to `/api/login`.
2. That route verifies them via the backend `POST /auth/check` and receives a JWT.
3. The route sets an **httpOnly** session cookie on this origin
   (`Secure` controlled by `COOKIE_SECURE`).
4. Server components read the cookie and forward the JWT to the backend as a
   Bearer token. `/api/logout` clears the cookie.

## Pages
- `/login` — admin login
- `/dashboard`, `/brokers`, `/form`, `/distribution`, `/leads` — admin (guarded)
- `/<slug>` — **public** lead form (no auth), e.g. `/lead-registration`

`src/middleware.ts` redirects guarded routes to `/login` when no session cookie
is present; the `(admin)` layout then validates the JWT against the backend.

## Custom server & IP capture
`server.js` is a thin wrapper around Next used for **both** dev and production.
It injects `x-real-ip` from the socket when no upstream `x-forwarded-for` exists,
so the public form captures the real visitor IP even with no reverse proxy in
front of the app. `app/api/submit/route.ts` reads `x-forwarded-for` → `x-real-ip`
and forwards it to the backend.

## Build & run
```bash
npm run build
PORT=8205 npm start          # NODE_ENV=production node server.js → binds 0.0.0.0:8205
```

## Deploy (VPS, PM2)
```bash
PORT=8205 pm2 start npm --name lead-frontend -- run start
```
