-- SSU Bulan Campus Boarding House Verification System
-- Supabase PostgreSQL Database Schema

-- 1. Profiles Table (Students, Owners, Verifiers)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role TEXT CHECK (role IN ('STUDENT', 'OWNER', 'VERIFIER')) DEFAULT 'STUDENT',
    contact_information TEXT,
    messenger_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Listings Table (Boarding houses near SSU Bulan Campus)
CREATE TABLE IF NOT EXISTS public.listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    monthly_price NUMERIC(10, 2) NOT NULL,
    address TEXT NOT NULL,
    latitude DOUBLE PRECISION DEFAULT 12.66737,
    longitude DOUBLE PRECISION DEFAULT 123.88159,
    facilities TEXT[] DEFAULT '{}',
    status TEXT CHECK (status IN ('AWAITING_VERIFICATION', 'VERIFIED', 'REJECTED', 'RESERVED', 'TAKEN', 'EXPIRED')) DEFAULT 'AWAITING_VERIFICATION',
    rejection_reason TEXT,
    photos TEXT[] DEFAULT '{}',
    verified_by TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    verified_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Messages Table (Inquiries and viewings between students and owners)
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID REFERENCES public.listings(id) ON DELETE CASCADE,
    sender_email TEXT NOT NULL,
    recipient_email TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Audit Logs Table (System integrity & major user actions)
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT,
    actor_email TEXT NOT NULL,
    actor_name TEXT NOT NULL,
    actor_role TEXT CHECK (actor_role IN ('STUDENT', 'OWNER', 'VERIFIER', 'SYSTEM')) DEFAULT 'SYSTEM',
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.audit_logs ADD COLUMN IF NOT EXISTS user_id TEXT;

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs (action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs (user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read access for verified listings
DROP POLICY IF EXISTS "Allow public read access for verified listings" ON public.listings;
CREATE POLICY "Allow public read access for verified listings" ON public.listings
    FOR SELECT USING (status = 'VERIFIED' OR status = 'RESERVED' OR status = 'TAKEN');

-- Allow authenticated users to insert listings
DROP POLICY IF EXISTS "Allow owners to insert listings" ON public.listings;
CREATE POLICY "Allow owners to insert listings" ON public.listings
    FOR INSERT WITH CHECK (true);

-- Allow public read for profiles
DROP POLICY IF EXISTS "Allow public read profiles" ON public.profiles;
CREATE POLICY "Allow public read profiles" ON public.profiles
    FOR SELECT USING (true);

-- Allow public insert for messages/inquiries
DROP POLICY IF EXISTS "Allow sending messages" ON public.messages;
CREATE POLICY "Allow sending messages" ON public.messages
    FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow reading messages" ON public.messages;
CREATE POLICY "Allow reading messages" ON public.messages
    FOR SELECT USING (true);

-- Allow appending and reading audit logs for system integrity monitoring
DROP POLICY IF EXISTS "Allow inserting audit logs" ON public.audit_logs;
CREATE POLICY "Allow inserting audit logs" ON public.audit_logs
    FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow reading audit logs" ON public.audit_logs;
CREATE POLICY "Allow reading audit logs" ON public.audit_logs
    FOR SELECT USING (true);
