# Mentor Directory — setup notes

A searchable directory of potential mentors. Next.js (App Router) + Prisma + PostgreSQL,
one process on port 3000. There is no separate API service: server components read the
database directly, and mutations go through route handlers under `src/app/api`.

## Design language

Dark monochrome and high-contrast, in the structural language of grok-build.directory: near-black
paper (`#0A0A0A`), `#111111` surfaces, off-white ink (`#F5F5F5`), grey secondary text, `#262626`
hairlines, system sans everywhere. Pill-shaped buttons and controls (`rounded-full`), `rounded-xl`
panels, dense ranked directory rows. No cream, no serif headings, no decorative gradients. Tokens
live in `tailwind.config.ts` and the component classes (`.btn-*`, `.field`, `.eyebrow`, `.card`) in
`src/app/globals.css`. `font-serif` is aliased to the sans stack so older markup stays consistent.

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

| Role  | Email                     | Password   |
| ----- | ------------------------- | ---------- |
| Admin | admin@mentordirectory.dev | Admin1234! |

The seed creates **no mentor profiles**. A directory of real people must not contain invented
placeholders; real, reviewed profiles enter through `npm run db:import`.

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

## Directory at scale

The directory is designed for 100k+ profiles, most of which never sign up.

- Listing pages paginate on the server (`PAGE_SIZE = 24`), search runs against the denormalised
  lowercase `searchText` column, and sort keys are indexed (`status+createdAt`, `yearsExperience`,
  `lastActiveAt`, `name`).
- `prisma/seed.ts` creates `pg_trgm` and GIN indexes on `searchText` and `name` at boot, so
  `contains`/`ILIKE` stays fast over six figures. On managed Postgres without `CREATE EXTENSION`
  rights, create those indexes once from the dashboard; search still works without them, slower.
- Filter facets are computed in Postgres with `DISTINCT unnest(...)` and cached for five minutes,
  instead of loading every published row into the app.
- Bulk load a researched dataset with `npm run db:import -- ./data/mentors.jsonl` (one JSON object
  per line, upserted by slug in batches of 200). This is the landing point for an automated
  pipeline: research/enrich an agent, write JSONL, import. Re-running a batch is idempotent.
- `photoUrl` drives real profile pictures (a hosted URL or object-storage URL). Without one the UI
  falls back to a neutral monogram. No placeholder portraits are seeded.

## Verified directory model

- `Mentor.verification` is `VERIFIED`, `PARTIALLY_VERIFIED` or `UNVERIFIED`. The import
  pipeline only publishes `VERIFIED` records; partial records stay in the admin research
  queue until a second independent source is recorded.
- Every professional claim is backed by `MentorSource` rows (source URL, source type, what it
  supports, checked date). Every public contact field is mirrored by a `MentorContact` row with
  its own source URL and verification status. Contact details are never guessed.
- `researchStatus` tracks the workflow: `DISCOVERED` → `RESEARCHING` → `READY_FOR_REVIEW` →
  `APPROVED` / `REJECTED` / `NEEDS_REVERIFICATION` / `ARCHIVED`.
- Mentorship classification is derived from `profileType`, `availability` and
  `acceptingRequests`. A person is only shown as open to mentorship when the record explicitly
  says so; everyone else is a potential mentor with unknown willingness.
- `photoUrl` requires `imageSourceUrl`. Without a lawfully sourced photograph the UI shows a
  neutral monogram, never a stock or generated portrait.

## Research pipeline

- `data/mentors.jsonl` holds the researched batch, one real person per line.
- `npm run db:import -- ./data/mentors.jsonl --dry-run` validates without writing. The gate
  refuses a record with no source URL, a `VERIFIED` record with fewer than two independent
  sources, a photo without an image source, or a contact field without its own source.
- `npm run db:export -- ./data/export.jsonl` writes the same shape back out, including sources,
  contacts and research metadata.
- `/admin/research` is the research queue and dashboard. Every number is a live database count.
  Milestones (100 / 250 / 500 / 750 / 1,000 verified) only advance when verified records exist.
- The directory currently holds 106 verified profiles and 3 partial records waiting for a second
  source. The 100-profile opt-in batch comes from the Awesome OSS Mentors list
  (`github.com/lenadroid/awesome-oss-mentors`), whose contributors volunteered to help first-time
  contributors; every record cites that list and the person's public profile. Experience years are
  unknown for that batch and display as blank, not zero. Never fill the gap with invented people or
  details; report the real count.

## Notes

- Profile photographs are optional URLs; without one the UI renders a deterministic
  typographic monogram, so no external image host is required.
- Roles are `USER`, `MENTOR`, `ADMIN`. A user gains the mentor role when they create a
  profile. Verification and publication status are only writable by an administrator
  (mentors cannot change their own verification).
- `searchText` is a denormalised lowercase column rebuilt on every profile write; search
  uses `contains` against it so partial matches work across name, title, skills,
  expertise, industry, company and biography.
