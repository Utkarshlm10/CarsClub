-- ============================================================
--  Cars Club – Supabase Database Schema
--  Run this entire file in the Supabase SQL Editor:
--  https://app.supabase.com → Project → SQL Editor → New query
-- ============================================================

-- ── 1. garage_settings ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.garage_settings (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  garage_name  text,
  subtitle     text,
  owner_name   text,
  phone        text,
  address      text,
  gst_number   text,
  bill_prefix  text DEFAULT 'CC',
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id)                        -- one row per user
);

ALTER TABLE public.garage_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own garage_settings"
  ON public.garage_settings
  FOR ALL
  USING  (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());


-- ── 2. customers ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.customers (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_name   text,
  phone           text,
  vehicle_name    text,
  vehicle_number  text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_customers_user_id        ON public.customers(user_id);
CREATE INDEX IF NOT EXISTS idx_customers_phone          ON public.customers(phone);
CREATE INDEX IF NOT EXISTS idx_customers_vehicle_number ON public.customers(vehicle_number);

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own customers"
  ON public.customers
  FOR ALL
  USING  (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());


-- ── 3. bills ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.bills (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_id   uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  bill_number   text,
  bill_date     date,
  total_amount  numeric(12, 2) DEFAULT 0,
  total_profit  numeric(12, 2) DEFAULT 0,
  status        text DEFAULT 'saved',
  -- Denormalised customer fields (kept for quick display without joins)
  customer_name   text,
  phone           text,
  vehicle_name    text,
  vehicle_number  text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bills_user_id    ON public.bills(user_id);
CREATE INDEX IF NOT EXISTS idx_bills_bill_number ON public.bills(bill_number);
CREATE INDEX IF NOT EXISTS idx_bills_created_at  ON public.bills(created_at);
CREATE UNIQUE INDEX IF NOT EXISTS uq_bills_user_bill_number ON public.bills(user_id, bill_number);

ALTER TABLE public.bills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own bills"
  ON public.bills
  FOR ALL
  USING  (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());


-- ── 4. bill_items ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.bill_items (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id      uuid NOT NULL REFERENCES public.bills(id) ON DELETE CASCADE,
  description  text,
  note         text,
  amount       numeric(12, 2) DEFAULT 0,
  profit       numeric(12, 2) DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bill_items_bill_id ON public.bill_items(bill_id);

ALTER TABLE public.bill_items ENABLE ROW LEVEL SECURITY;

-- bill_items access: allowed if the parent bill belongs to the calling user
CREATE POLICY "Users manage own bill_items"
  ON public.bill_items
  FOR ALL
  USING (
    EXISTS (
      SELECT 1
      FROM public.bills b
      WHERE b.id = bill_items.bill_id
        AND b.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.bills b
      WHERE b.id = bill_items.bill_id
        AND b.user_id = auth.uid()
    )
  );


-- ── 5. updated_at trigger (optional but useful) ──────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_garage_settings_updated_at
  BEFORE UPDATE ON public.garage_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER trg_bills_updated_at
  BEFORE UPDATE ON public.bills
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER trg_bill_items_updated_at
  BEFORE UPDATE ON public.bill_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
