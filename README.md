This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

A shop directory: authenticated users register a shop with a Google-verified
address, and anyone signed in can search the directory by location, name, or
category.

## Setup

1. **Supabase**
   - Create a project at [supabase.com](https://supabase.com).
   - Run the migration in `supabase/migrations/0001_init.sql` (SQL editor, or
     `supabase db push` if you're using the CLI). It creates the `shops`
     table, row-level security policies, and the `nearby_shops` search
     function.
   - Under Settings → API Keys (or the project's Connect dialog), copy the
     Project URL and the **publishable key** (`sb_publishable_...`) — the
     modern replacement for the legacy anon key. Don't use the connection
     string from the Postgres/Connect tab; that's a database credential, not
     the API URL.
   - By default new signups require email confirmation — the confirmation
     link points at `/auth/confirm`, handled by
     `app/auth/confirm/route.ts`.

2. **Google Places API (New)**
   - In Google Cloud Console, enable the **Places API (New)** and create an
     API key.
   - Restrict the key to the Places API (and, if possible, to your server's
     IP) — it's used server-side only, never exposed to the browser.

3. **Environment variables**
   - Copy `.env.local.example` to `.env.local` and fill in the three values
     above (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
     `GOOGLE_PLACES_API_KEY`). Real secrets go in `.env.local` only — it's
     gitignored. Never put real values in `.env.local.example`, which is
     committed to the repo.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
