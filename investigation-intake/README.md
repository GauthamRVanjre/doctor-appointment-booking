# Investigation report intake

This Node service is deployed separately from Doc Care. Its Postgres database belongs to the investigation application.

1. Apply `schema.sql` in the investigation app's Supabase database. Use a server-side Postgres connection that can read and insert into `public.reports`.
2. In this directory, install dependencies with `npm install`. Set `DATABASE_URL` and `INVESTIGATION_REPORTS_TOKEN` (a random secret of at least 32 characters). Run `npm start`. The service listens on `PORT`, default 3001.
3. In Doc Care, set `INVESTIGATION_REPORTS_URL` to the service's full `/reports` URL and `INVESTIGATION_REPORTS_TOKEN` to the same secret. Use HTTPS for deployed requests or `http://localhost:3001/reports` for local development.

The browser posts to Doc Care. Doc Care forwards the validated report with the server token and a submission key. Retrying an identical submission with the same key returns success without inserting another row. A new row has no triage decision and is eligible for the future New queue.

My Appointments uses the separate Doc Care booking database. It shows confirmed demo bookings made after this change in the current browser. Guest history cookies expire after 30 days. For history to persist across local server restarts, set a stable `BOOKING_APPROVAL_SECRET` in Doc Care.
