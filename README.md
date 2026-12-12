# Fine Fit Studio – Gym Manager

```
client/   React + Vite frontend (your UI)
server/   Node.js backend API (no packages to install)
```

## Run (2 terminals)

**1. Backend** – Node 18 or newer

```bash
cd server
node src/index.js        # or: npm start   (npm run dev = auto restart)
```
Runs on http://localhost:8000. First start creates `server/data/db.json` with sample data.

**2. Frontend**

```bash
cd client
npm install
npm run dev
```
Open the URL Vite prints (http://localhost:5173). Sign up, then log in.

## Settings

| File | What |
|------|------|
| `client/.env` (copy `.env.example`) | `VITE_API_URL` – backend address |
| `server/.env` (copy `.env.example`) | `PORT`, `CORS_ORIGIN`, `JWT_SECRET` |

When you put the site online: set `VITE_API_URL` to the live backend URL before `npm run build`,
and set `CORS_ORIGIN` and `JWT_SECRET` in `server/.env`.

## API

| Method | Path | Login needed | What |
|--------|------|:---:|------|
| POST | `/register` | no | `{ name, email, phone, password }` |
| POST | `/login` | no | `{ email, password }` → `{ name, email, notify, token }` |
| GET / PUT | `/profile` | yes | your name + notification settings |
| GET | `/members` | yes | list members |
| POST | `/members` | yes | `{ name, phone, plan, status }` |
| DELETE | `/members/:phone` | yes | remove a member |
| GET | `/trainers`, `/classes`, `/payments`, `/reports` | yes | data for those pages |

Passwords are stored hashed (scrypt). Login gives a signed token valid for 7 days.
10 wrong passwords from one address block login for 15 minutes.

## Database

One JSON file: `server/data/db.json` (back it up to back up your data).
Delete it to reset to sample data. All database code is in `server/src/db.js`,
so moving to MongoDB / MySQL later means changing only that file.
