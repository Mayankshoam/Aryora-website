-- Ayor Advance-Purchase Plans: Supabase Schema & Private KYC Storage
-- Run this SQL in your Supabase SQL Editor before enabling production enrolments.

CREATE TABLE IF NOT EXISTS public.plan_enrolments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference TEXT UNIQUE NOT NULL,
  plan TEXT NOT NULL CHECK (plan IN ('glow', 'heirloom')),
  monthly_amount INTEGER NOT NULL CHECK (monthly_amount >= 2000 AND monthly_amount <= 25000),
  status TEXT NOT NULL DEFAULT 'booked',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  customer_name TEXT NOT NULL,
  customer_mobile TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  recipient_name TEXT,
  recipient_mobile TEXT,
  id_type TEXT NOT NULL,
  id_last4 TEXT NOT NULL,
  encrypted_id_number TEXT NOT NULL,
  id_storage_path TEXT NOT NULL,
  bank_holder_name TEXT NOT NULL,
  bank_last4 TEXT NOT NULL,
  encrypted_bank_account TEXT NOT NULL,
  ifsc TEXT NOT NULL,
  consent_terms BOOLEAN NOT NULL DEFAULT FALSE,
  consent_privacy BOOLEAN NOT NULL DEFAULT FALSE,
  consent_timestamp TIMESTAMPTZ NOT NULL,
  terms_version TEXT NOT NULL
);

-- Enable Row Level Security and deny all public/anon reads or writes.
-- Only server-side service_role requests may insert or inspect records.
ALTER TABLE public.plan_enrolments ENABLE ROW LEVEL SECURITY;

-- Private storage bucket for KYC documents (never public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'plan-kyc-private',
  'plan-kyc-private',
  FALSE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;
