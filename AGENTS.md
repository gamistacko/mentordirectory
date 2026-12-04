# Mentor Directory — setup notes

A searchable directory of potential mentors. Next.js (App Router) + Prisma + PostgreSQL,
one process on port 3000. There is no separate API service: server components read the
database directly, and mutations go through route handlers under `src/app/api`.

## Running it

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

The `app` service installs dependencies, generates the Prisma client, pushes the schema,
seeds the database, and then starts `next dev` on `0.0.0.0:3000`. The first boot takes a
couple of minutes; the compose healthcheck hits `/api/health`.

Source is bind-mounted, so edits hot-reload. `.next` and `node_modules` are named volumes.
If a change does not appear, `docker compose -f docker-compose.base44.yml restart app`.

## Database

- Postgres 16 in the `db` service, data in the `db_data` volume.
- `npx prisma db push` is used instead of migration files: this project started from an
  empty repository, and `db push` keeps the sandbox schema in sync on every boot.
- `npm run db:seed` is idempotent (upserts) and runs on every boot.

### Seed accounts (development only)

| Role   | Email                        | Password      |
| ------ | ---------------------------- | ------------- |
| Admin  | admin@mentordirectory.dev    | Admin1234!    |
| User   | alex@example.com             | Password123!  |
| Mentor | amara@example.com            | Password123!  |

All seeded mentor profiles are **fictional**. They exist to demonstrate the directory and
are labelled as sample data in the site footer. Do not treat them as real people.

## Environment

- `DATABASE_URL` is set inline in compose (local infrastructure, generated credentials).
- `AUTH_SECRET` signs the session cookie. It is delivered via `/run/base44/app.env`; the
  code falls back to a development-only constant when it is absent so the repo runs
  anywhere. Set a real value in production.
- `SITE_URL` is used for canonical URLs, Open Graph URLs, JSON-LD and the sitemap. Defaults
  to the app's public domain; override it per environment.

## Verifying

- `curl -s localhost:3000/api/health` → `{"ok":true,"database":"up"}`
- Type check: `docker compose -f docker-compose.base44.yml exec -T app npm run typecheck`
- Public pages render without an account; `/dashboard`, `/mentor-dashboard`, and `/admin`
  are protected by `src/middleware.ts` (JWT cookie) and re-checked server-side.

## Notes

- Profile photographs are optional URLs; without one the UI renders a deterministic
  typographic monogram, so no external image host is required.
- Roles are `USER`, `MENTOR`, `ADMIN`. A user gains the mentor role when they create a
  profile. Verification and publication status are only writable by an administrator
  (mentors cannot change their own verification).
- `searchText` is a denormalised lowercase column rebuilt on every profile write; search
  uses `contains` against it so partial matches work across name, title, skills,
  expertise, industry, company and biography.
