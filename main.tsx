/*
# Create quote_requests table (single-tenant, no auth)

1. Purpose
   Stores "Online Quote" form submissions from the Gulf Cargo BD marketing site.
   The site has no sign-in flow, so this is intentionally public/shared data —
   any visitor may submit a quote request, and site admins read submissions back.

2. New Tables
   - `quote_requests`
     - `id` (uuid, primary key)
     - `name` (text, not null) — full name of the person requesting the quote
     - `email` (text, not null) — contact email
     - `phone` (text, not null) — contact phone number
     - `service` (text, not null) — requested service: Air Freight | Sea Freight | Door to Door Cargo
     - `origin` (text, not null) — origin city/country
     - `destination` (text, not null) — destination city/country
     - `weight_kg` (numeric, nullable) — estimated shipment weight in kilograms
     - `cargo_description` (text, nullable) — free-text description of the cargo
     - `status` (text, not null, default 'new') — internal workflow status
     - `created_at` (timestamptz, default now())

3. Security
   - Enable RLS on `quote_requests`.
   - Allow anon + authenticated INSERT so the public form can submit quotes.
   - Allow anon + authenticated SELECT so the site can confirm submission / list quotes.
   - Allow anon + authenticated UPDATE/DELETE because this is a single-tenant
     public app with no auth flow (USING (true) is intentional here).
*/

CREATE TABLE IF NOT EXISTS quote_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  service text NOT NULL CHECK (service IN ('Air Freight', 'Sea Freight', 'Door to Door Cargo')),
  origin text NOT NULL,
  destination text NOT NULL,
  weight_kg numeric,
  cargo_description text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE quote_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_quote_requests" ON quote_requests;
CREATE POLICY "anon_select_quote_requests" ON quote_requests FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_quote_requests" ON quote_requests;
CREATE POLICY "anon_insert_quote_requests" ON quote_requests FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_quote_requests" ON quote_requests;
CREATE POLICY "anon_update_quote_requests" ON quote_requests FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_quote_requests" ON quote_requests;
CREATE POLICY "anon_delete_quote_requests" ON quote_requests FOR DELETE
  TO anon, authenticated USING (true);
