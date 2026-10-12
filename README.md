# TenaExpress — Care & Technician Registration

A registration website built with **Next.js (App Router)**, **TypeScript**,
**Node.js API routes**, and **PostgreSQL** — now with **authentication**.

## Features

- **Home page** with two centered options:
  - 🏠 **Request for Care** — submit a request for a trusted technician.
  - 🔧 **Register as Technician** — join the professional network.
- **Accounts & authentication**
  - Sign up (`/register`) and sign in (`/login`) with email + password.
  - Roles: `client`, `technician`, `admin` (admin can never be self-assigned).
  - Server-side sessions stored in PostgreSQL; only a sha256 of the token is kept.
  - `httpOnly`, `sameSite=lax`, `secure`-in-production session cookie.
  - Protected `/dashboard`; admins additionally get the `/admin` area.
- **Technician approval workflow**
  - Technician registrations start as `pending` and are hidden from the public
    directory until an admin **approves** (or **rejects**) them.
  - Admin reviews at `/admin/technicians` with search, status filter and pagination.
- **Admin area** (`/admin`, admin-only, guarded by a layout)
  - **Overview** — live counts of pending/approved/rejected technicians, care requests, users.
  - **Technicians** — approve/reject, search, status tabs.
  - **Care requests** — searchable, paginated list.
  - **Users** — searchable, paginated account list.
- **Public technicians directory** (`/technicians`) — approved technicians only, with totals and search.
- Both forms persist to PostgreSQL via Node.js API routes and are linked to the
  signed-in user when there is a session.

## Tech stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS v4 (CSS-first `@theme` tokens)
- PostgreSQL (`pg`) + `pg_trgm` GIN indexes for fast search
- Authentication: Node's built-in `crypto` (`scrypt` password hashing) — **no extra dependencies**

## Brand palette

Defined once as semantic tokens in `app/globals.css` (`@theme`) and used via
`brand-*`, `trust-*`, and `gold-*` utilities across the app.

| Token | Hex | Role | Used for |
| --- | --- | --- | --- |
| Habesha Green | `#00A86B` (`brand-500`) | Primary / brand hero | Logo, accents, "Verified", focus rings, hover borders, approved states |
| Trust Blue | `#1E40AF` (`trust-700`) | Actions | Buttons, links, primary text, admin badge |
| Adey Gold | `#F59E0B` (`gold-500`) | Accent / alert | Pending status, highlights, warning banners |
| Clinical Slate White | `#F8FAFC` | Background | Page background (`slate-50`) |
| Ink Obsidian | `#0F172A` | Text / headers | Body & heading text (`slate-900`) |

To change the brand, edit the `--color-brand-*` / `--color-trust-*` /
`--color-gold-*` values in `app/globals.css` — every screen updates automatically.


## Architecture

The app follows a **layered, modular** design:

```
UI (server components + server actions)
  └─ lib/repositories/*   data access (all SQL lives here, parameterized)
       └─ lib/db.ts       pg pool
```

- **`lib/repositories/`** — one module per aggregate (`technicians`, `care-requests`,
  `users`). All queries are parameterized and paginated. Listings use
  `COUNT(*) OVER ()` so the exact total and the current page come back in a
  **single round-trip**.
- **`lib/pagination.ts`** — shared page/search parsing helpers.
- **`lib/actions/technicians.ts`** — server actions for approve/reject (admin-only,
  with `revalidatePath`).
- **`components/ui/*`** — reusable `SearchBox`, `Pagination`, `StatusBadge`,
  `StatusTabs`, `StatCard`.
- **Search performance** — a generated `search_text` column plus a GIN trigram
  index (`idx_technicians_search_text`) keeps multi-column `ILIKE` fast as data grows.


## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the database

Copy `.env.local` (already present) and confirm the connection string.
The `#` in the password is URL-encoded as `%23`:

```
DATABASE_URL=postgresql://postgres:Biruhken%2321@localhost:5432/TenaExpress_DB
```

### 3. Create the tables

Run the SQL in `db/schema.sql` against `TenaExpress_DB`. This is idempotent, so
it is safe to re-run and adds the `users` and `sessions` tables plus the
`user_id` columns:

```bash
psql -U postgres -h localhost -p 5432 -d TenaExpress_DB -f db/schema.sql
```

### 4. Create an administrator

Admin accounts cannot be created through the public sign-up form:

```bash
npm run create-admin
# defaults to admin@tenaexpress.com / Admin@12345 — change these!
# or: npm run create-admin -- you@example.com "YourP@ss1" "Your Name"
```

### 5. Run the dev server

```bash
npm run dev
```

Open http://localhost:3000

## Routes

| Route | Method | Auth | Purpose |
| --- | --- | --- | --- |
| `/login` | page | public | Sign in |
| `/register` | page | public | Create an account |
| `/dashboard` | page | required | Signed-in area (technicians see their application status) |
| `/technicians` | page | public | Public directory of approved technicians (search) |
| `/admin` | page | admin | Admin overview (counts) |
| `/admin/technicians` | page | admin | Approve/reject + search + filter |
| `/admin/care-requests` | page | admin | Care requests (search, paginated) |
| `/admin/users` | page | admin | User accounts (search, paginated) |
| `/api/auth/register` | POST | public | Create account + start session |
| `/api/auth/login` | POST | public | Start session |
| `/api/auth/logout` | POST | — | Destroy session |
| `/api/auth/me` | GET | optional | Current user (401 when anonymous) |
| `/api/care-requests` | POST | optional | Create care request (linked to user if signed in) |
| `/api/technicians` | POST | optional | Submit technician application (starts `pending`) |

## Tests

Start the server on another port, then run the smoke tests:

```bash
npm run build && npm run start -- -p 3111
npm run test:auth      # registration, login, logout, validation, token forgery
npm run test:admin     # role enforcement + hashing checks
npm run test:forms     # care-request + technician submission endpoints
npm run test:approval  # pending -> approved workflow, directory filtering, search
npm run test:actions   # approve/reject transitions + GIN index usage (DB-level)
npm run test:db        # raw DB connection + register/login persistence
```


## Password policy

- Minimum 8 characters.
- Must contain at least one letter and one number.
- Stored as `scrypt$<salt>$<derived-key>`; verified with `timingSafeEqual`.
- Login failures return one generic message so valid emails cannot be enumerated.

## Project structure

```
app/
  page.tsx                      # Home page (two options, auth-aware nav)
  login/page.tsx                # Sign in
  register/page.tsx             # Create an account
  dashboard/page.tsx            # Signed-in area (+ own application status)
  technicians/page.tsx          # Public directory of approved technicians
  admin/layout.tsx              # Admin shell + guard (all /admin/* pages)
  admin/page.tsx                # Admin overview (counts)
  admin/technicians/page.tsx    # Approve/reject, search, status filter
  admin/care-requests/page.tsx  # Care requests (search, paginated)
  admin/users/page.tsx          # User accounts (search, paginated)
  request-care/page.tsx         # "Request for Care" form
  register-technician/page.tsx  # "Register as Technician" form (starts pending)
  api/auth/register/route.ts    # POST -> users + session cookie
  api/auth/login/route.ts       # POST -> session cookie
  api/auth/logout/route.ts      # POST -> delete session
  api/auth/me/route.ts          # GET  -> current user
  api/care-requests/route.ts    # POST -> care_requests table
  api/technicians/route.ts      # POST -> technicians table
  layout.tsx, globals.css
components/
  AuthShell.tsx                 # Shared login/register card
  FormField.tsx                 # Shared form UI
  LogoutButton.tsx              # Client-side logout
  TechnicianActions.tsx         # Approve/reject buttons (server actions)
  ui/SearchBox.tsx              # Debounced URL search
  ui/Pagination.tsx             # Windowed, state-preserving pager
  ui/StatusBadge.tsx            # pending/approved/rejected badge
  ui/StatusTabs.tsx             # Status filter tabs
  ui/StatCard.tsx               # Dashboard stat card
lib/
  auth.ts                       # Sessions, cookies, role guards
  password.ts                   # scrypt hashing + validators
  pagination.ts                 # page/search parse helpers
  actions/technicians.ts        # approve/reject server actions
  repositories/                 # Data access layer (all SQL here)
    index.ts                    # barrel export
    types.ts                    # shared row/domain types
    technicians.ts              # list, counts, status transitions
    care-requests.ts            # list + count
    users.ts                    # list + count
  db.ts                         # PostgreSQL connection pool
db/schema.sql                   # users, sessions, care_requests, technicians
                                 # + status/approval cols + search indexes
scripts/
  create-admin.mjs              # Seed an admin account
  test-auth.mjs                 # Auth flow smoke test
  test-admin.mjs                # Role & hashing checks
  test-forms.mjs                # Submission endpoints
  test-approval.mjs             # Approval workflow + search + access
  test-actions.mjs              # Approve/reject transitions + index usage
  verify-db.mjs                 # Raw DB connection + persistence
```


