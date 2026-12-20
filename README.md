# Warranty Vault (Cofre de Garantias)

Web MVP for tracking durable goods, storing invoices/receipts securely, and monitoring warranty expirations and preventive maintenance schedules — with shared groups support (Home, Office, Family).

## Tech Stack

- **Runtime & Automation**: [mise](https://mise.jdx.dev/) (`node` LTS, `pnpm` latest, `task` latest) + [Task](https://taskfile.dev/) (`Taskfile.yml`)
- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 (mobile-first, dark mode, i18n in PT/EN/ES)
- **Backend**: Supabase (Auth, PostgreSQL with RLS, private Storage)
- **Validation & UI**: Zod, Lucide Icons, Sonner Toasts

## Features

1. **Authentication & Groups**
   - Email/password sign-in & sign-up plus Google OAuth via Supabase Auth.
   - Automatic creation of a personal default group on first signup.
   - Shared groups with 8-character invite codes.
2. **Main Dashboard**
   - Summary cards: total registered items (+ total value), warranties expiring within 30 days, and upcoming/overdue maintenance.
   - Filters by group, category, warranty status, and text search.
   - Status badges: Active (green), Expiring soon (amber), Expired (red).
3. **Item Registration & Editing**
   - Product name, brand/model, category, purchase date, warranty duration (months), price paid, optional preventive maintenance interval, and notes.
   - Receipt upload (JPG/PNG/WEBP/PDF up to 10 MB) to private Supabase Storage bucket `receipts`.
4. **Item Details & Maintenance Timeline**
   - Warranty progress bar and full metadata.
   - Inline receipt preview (image or PDF) and download via signed URLs.
   - Maintenance history timeline with automatic next-maintenance date recalculation.

## Local Setup

### 1. Install tools & dependencies

```bash
cd warranty-vault
task setup
```

### 2. Configure Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/schema.sql`](./supabase/schema.sql).
3. (Optional) Enable **Google OAuth** under **Authentication → Providers** and add `http://localhost:3000/auth/callback` to Redirect URLs.
4. Fill in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Run the app

```bash
task dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Tasks (`Taskfile.yml`)

Run `task` to list all commands:

- `task setup` — install mise tools, dependencies, and initialize `.env.local`
- `task dev` — start development server
- `task build` — build production bundle
- `task start` — start production server
- `task lint` — run ESLint
- `task typecheck` — run TypeScript type check
- `task check` — run `typecheck` + `lint`
- `task verify` — run `typecheck` + `lint` + `build`
- `task clean` — clean `.next` and TypeScript build cache
