# Wasco OS

Operating system for Wasco Trading Company — a full-stack Next.js app covering
operations (documents, clients, suppliers, shipments, statement), intelligence
(AI sourcing, bank OCR, risk scoring, chat archives), growth (public marketing
site, leads, case studies, AI content drafter), and scale (auth, roles, client
portal, analytics, autonomous sourcing agent).

---

## For end users (Windows, non-technical)

- Installation (one-click): [`GETTING_STARTED_AR.md`](./GETTING_STARTED_AR.md) (Arabic)
- Daily use + feature walkthrough: [`MANUAL_AR.md`](./MANUAL_AR.md) (Arabic)

The installer is `install.bat` — it uses `winget` to install Node.js + Git,
clones this repo, runs setup, creates a desktop shortcut, and launches the app.
End user downloads a single file, double-clicks it, and after ~10 minutes
everything is ready.

---

## Stack

- **Next.js 16** (App Router, Turbopack, `proxy.ts` middleware)
- **TypeScript + Tailwind**
- **Prisma ORM + SQLite** (`better-sqlite3` adapter)
- **NextAuth v5** (Credentials provider, JWT sessions, role-based middleware)
- **@react-pdf/renderer** — all documents generated client-side
- **Anthropic SDK** — Claude Opus 4.7 for all AI features
- **Resend** — email sending (optional)
- **17track** — shipment tracking (optional)
- **Recharts** — analytics charts

## Quick start (developer machine)

```bash
# One-time
cp .env.example .env      # then edit .env to fill in your values
npm install
npx prisma migrate deploy
npx prisma generate
npx tsx prisma/seed.ts

# Every run
npm run build
npm start                 # → http://localhost:3000
```

Default login after seed (from `.env`):
- email: value of `SEED_OWNER_EMAIL`
- password: value of `SEED_OWNER_PASSWORD`

## One-click Windows launcher

- `wasco-setup.bat` — first-time setup (checks prereqs, installs, migrates, builds).
- `wasco-start.bat` — daily launch (auto-backup DB, git pull, migrate, build, start, open browser).

## Route map

| Route | Purpose |
|---|---|
| `/` | Admin dashboard (owner/staff/accountant only) |
| `/login` | Login |
| `/documents`, `/documents/[id]`, `/documents/new` | Quote / Invoice / Proforma / CI / PL |
| `/clients`, `/suppliers`, `/statement`, `/statement/import` | Core operations |
| `/shipments`, `/shipments/[id]` | Internal shipment tracking |
| `/sourcing`, `/chats` | AI tools |
| `/analytics` | Charts dashboard |
| `/marketing/leads`, `/marketing/case-studies`, `/marketing/posts` | Marketing admin |
| `/site`, `/site/ar`, `/site/services`, `/site/case-studies/[slug]`, `/site/quote-request`, `/site/contact`, `/site/about` | Public marketing site |
| `/portal`, `/portal/documents`, `/portal/shipments` | Client portal (`client_user` role only) |
| `/track/[token]` | Public shipment tracking link |

## Data safety

- `prisma/dev.db` is gitignored — your business data never touches GitHub.
- `wasco-start.bat` snapshots `prisma/dev.db` to `prisma/backups/` before every update.
- All schema migrations are additive — they never drop data.

## Deploying to Postgres (optional)

The SQLite adapter assumes a local file. For production deployment to Vercel
or a VPS, swap to Postgres:

1. Replace `provider = "sqlite"` with `postgresql` in `prisma/schema.prisma`.
2. Swap `PrismaBetterSqlite3` for `PrismaPg` in `lib/db.ts` and `prisma/seed.ts`.
3. Set `DATABASE_URL` to your Postgres URL.
4. `npx prisma migrate deploy` against the new DB.

## License

Private. Owned by Wasco Trading Company.
