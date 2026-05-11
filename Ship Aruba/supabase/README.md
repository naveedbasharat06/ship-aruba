# Supabase Setup

This folder is the home for Supabase database work.

## Current structure

- `supabase/migrations/` - SQL migrations for tables, policies, and schema changes
- `src/lib/supabase/` - Supabase client and environment helpers used by the React app
- `src/features/contact/` - contact-form backend logic and types
- `src/features/workflow/` - workflow hydration and persistence layer

## What this app expects

- `public.clients`, `public.packages`, `public.invoices`, `public.ship_requests`, `public.ship_request_packages`, and `public.package_status_history`
- RLS enabled with MVP-friendly anon access
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` or `VITE_SUPABASE_ANON_KEY`

## Next steps

1. Add your real Supabase project URL and anon key to `.env`
2. Run the SQL migration in `supabase/migrations/202605120001_create_workflow_tables.sql`
3. Restart the Vite dev server

## Notes

- The frontend now hydrates the workflow from Supabase and persists changes back to the database.
- This MVP keeps public access open so the browser client can operate directly against Supabase.
- Tighten the policies before production use.
