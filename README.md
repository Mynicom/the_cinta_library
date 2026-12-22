# The Cinta Library — Next.js edition

Standalone React / TypeScript / Next.js App Router implementation of The Cinta Library.
This project is completely independent of the original Laravel application: no PHP, Blade,
Laravel routes, or Laravel packages are used at runtime.

## Requirements

- Node.js 20.9+ (tested on Node 22)
- A writable `data/` directory at runtime (for `data/store.json` and uploaded covers)

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build & deploy

```bash
npm run build
npm start
```

Set `CINTA_SESSION_SECRET` to a strong random value in production (used to sign admin session cookies).

The entire `nextjs/` folder can be copied or uploaded on its own; it has no dependency on any
other project directory.

## Data

- `data/initial.json` — self-contained catalogue dataset seeded from the original project's
  controlled vocabularies and demonstration records.
- `data/store.json` — created automatically on first run from `initial.json`; all admin edits
  (items, vocabularies, users, cover uploads) are persisted here. Delete it to reset to the
  initial dataset.
- `data/uploads/` — uploaded cover images, served via `/api/uploads/[filename]`.

For a serverless deployment with a read-only filesystem, replace the JSON store in
`src/lib/db.ts` with your own persistent database or storage adapter.

## Development credentials

The seeded administrator account matches the original development seeder:

- Email: `admin@pustaka.cint.asia`
- Password: `change-me-immediately`

Change this password in `/admin/users` before any public deployment.

## Structure

- `src/app/` — App Router pages (public + `/admin`) and API route handlers (`src/app/api`)
- `src/components/` — React equivalents of the original Blade layouts and components
- `src/lib/` — independent data store, search/facets, auth, validation, and i18n logic
- `src/app/globals.css` — the original design tokens and component classes (Tailwind CSS v4)
- `public/` — the original fonts, logo, favicon, and robots.txt
