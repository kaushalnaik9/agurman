# AGURMAN website — handover package

Complete source of the AGURMAN photography & videography website, prepared so it can be
run locally or deployed to Netlify as a client demo. Read this file first.

## What is in this package

| Path | Contents |
| --- | --- |
| `src/routes/index.tsx` | The whole homepage (hero opening, approach, statistics, Selected Work, clients, services, team, closing section). |
| `src/routes/__root.tsx` | HTML shell, page title/meta, fonts, favicon. |
| `src/components/site/` | Header (glass nav + dropdowns + mobile menu), Selected Work gallery, reviews, services cards, team cards, closing section, contact form, footer, edge blur. |
| `src/lib/` | Content (`content.ts`: all text, links, photo lists), hero timing, WebGL2 gallery renderer (`print-ring-renderer.ts`) and its rules (`print-ring.ts`), contact form schema and server function. |
| `src/styles.css` | All styling (Tailwind CSS v4 + custom CSS, design tokens at the top). |
| `src/assets/*.asset.json` | One small pointer file per image. Each has a `url` field; the code imports the JSON and reads `.url`. |
| `public/media/` | **All 36 real image files** (photos, logos, backgrounds). In this package every pointer's `url` already points to `/media/<file>`, so images work on any host. |
| `public/favicon.png`, `public/robots.txt` | Site icon and robots file. |
| `src/test/` | Vitest tests for the hero timing, gallery rules, reviews rotation and contact form validation. |
| `docs/project-notes/` | The client's approved design rules and content facts (brand look, real figures, team, links). Follow them when changing anything. |
| `AGENTS.md` | Architecture rules for the codebase. |
| `netlify.toml` | Netlify build settings. |

## Stack

- TanStack Start v1 (React 19, TanStack Router, server-side rendering), Vite 8, TypeScript (strict).
- Tailwind CSS v4 (configured in `src/styles.css`, there is no `tailwind.config.js`).
- GSAP for the hero opening; a library-free WebGL2 renderer for Selected Work; Radix UI / shadcn components in `src/components/ui`.
- Build goes through `@lovable.dev/vite-tanstack-config` (public npm package) which bundles the TanStack Start, React, Tailwind and Nitro Vite plugins.

## Run locally

```bash
npm install        # .npmrc sets legacy-peer-deps (plain npm crashes without it); or: bun install
npm run dev        # http://localhost:8080 (or the port Vite prints)
npm run test       # 34 tests
npm run build
```

## Deploy to Netlify

1. Push this folder to a Git repository (or use `netlify deploy`).
2. Netlify reads `netlify.toml`: build command `npm run build`, publish directory `dist`, Node 22.
3. `vite.config.ts` already sets `nitro: { preset: "netlify" }`, so the build emits the static site into `dist/` and the server-rendering function into `.netlify/functions-internal/`.
4. Add the environment variables from `.env` in Netlify (Site settings → Environment variables). They are publishable (public) values only.

**Not verified:** the Netlify build could not be run in the environment this package was made in (it only builds for its own hosting). The original project builds and runs; if the Netlify build fails, the two places to adjust are the `nitro` option in `vite.config.ts` and `src/server.ts` (a thin wrapper around TanStack Start's server entry that renders a fallback error page).

**Simplest fallback for a demo:** the homepage has no data loading, so it can also be prerendered to static HTML (TanStack Start `prerender` option) and served as a plain static site.

## The one feature that will NOT work as-is: the "Contact Us" enquiry form

Everything else on the page is front-end only and needs no backend. The enquiry popup
(`src/components/site/ContactForm.tsx` → `src/lib/contact.functions.ts`) depends on the
original hosting:

- it saves the enquiry into a private database table (`contact_submissions`, schema in `drizzle/` and the SQL below) using a server-only key (`SUPABASE_SERVICE_ROLE_KEY`) that is **not included and cannot be exported**;
- it then emails the owner through `@lovable.dev/email-js` using `LOVABLE_API_KEY`, which is also only available on the original hosting.

On Netlify the form will open and validate, but sending will show an error. Options, easiest first:

1. For a visual demo only: leave it, or make `submitContact` return success without saving.
2. Use Netlify Forms: post the validated fields to a Netlify form instead of calling `submitContact`.
3. Use your own Supabase project: create the table below, set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Netlify, and replace `notifyOwner` with your own email service (e.g. Resend).

```sql
create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  created_at timestamptz not null default now()
);
alter table public.contact_submissions enable row level security;
-- no policies: only the server (service role) may read or write
```

## External links used by the site

- Booking ("Free Consultation", "Book a Consultation", "Book a Call"): Calendly link in `CONTACT.booking` (`src/lib/content.ts`).
- Client video: YouTube `dOJLvqPteKE` (thumbnail and embed load from YouTube).
- Navigation dropdown links point to pages on https://agurman.com/.
- Font: Inter, loaded from Google Fonts in `src/routes/__root.tsx`.

## Things to keep when editing (client-approved)

See `docs/project-notes/` for the full list. In short: only real AGURMAN photos, figures and reviews;
Inter everywhere; white editorial pages with approved dark header, hero, Selected Work and footer;
golden liquid-glass buttons; the hero must fit one screen; Selected Work runs photo 01 → 09 once in
each scroll direction and only turns when the section fills the screen.

Tip: open the site with `?stats` at the end of the address to see the gallery's frame time.
