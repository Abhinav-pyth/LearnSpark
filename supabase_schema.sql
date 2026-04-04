-- 🚀 EduVibe Enterprise: Supabase Master Schema
-- Copy this entire file and run it in the Supabase SQL Editor.

-- 1. Create Schools Table
CREATE TABLE public.schools (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  admin_id uuid, -- Will reference user_id eventually
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Profiles Table (Linked to Auth)
CREATE TABLE public.profiles (
  id uuid references auth.users on delete cascade PRIMARY KEY,
  username text UNIQUE NOT NULL,
  name text,
  role text NOT NULL CHECK (role IN ('superadmin', 'schooladmin', 'teacher', 'student')),
  school_id uuid references public.schools(id) on delete set null,
  status text NOT NULL DEFAULT 'pending',
  xp int DEFAULT 0,
  level int DEFAULT 1,
  badges jsonb DEFAULT '[]'::jsonb,
  streak int DEFAULT 1,
  last_active_date text
);

-- 3. Create Chapters Table
CREATE TABLE public.chapters (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  subject text DEFAULT 'general',
  summary text,
  concepts jsonb DEFAULT '[]'::jsonb,
  quiz jsonb DEFAULT '[]'::jsonb,
  fun_facts jsonb DEFAULT '[]'::jsonb,
  progress int DEFAULT 0,
  school_id uuid references public.schools(id) on delete cascade,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create Exams Table
CREATE TABLE public.exams (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  date text NOT NULL,
  chapter_id uuid references public.chapters(id) on delete set null,
  school_id uuid references public.schools(id) on delete cascade
);

-- 5. Create Quiz Results Table
CREATE TABLE public.quiz_results (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid references public.profiles(id) on delete cascade,
  school_id uuid references public.schools(id) on delete cascade,
  exam_title text NOT NULL,
  score int NOT NULL,
  timestamp bigint NOT NULL
);

-- =========================================================================
-- SUPER ADMIN SEEDING
-- To log in as the ultimate super admin, you need an initial account.
-- Run this AFTER the tables are created.
-- =========================================================================

-- First, create an auth user securely using Supabase Auth endpoints (or let the user sign up on the frontend as a superadmin initially for testing).
-- To make it easy: the frontend will allow anyone signing up with the username "superadmin" to bypass the normal flow for the sake of setting up your database!

-- TURN OFF RLS FOR NOW (To ensure the app connects immediately without hitting permission walls during this massive migration!)
ALTER TABLE public.schools DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_results DISABLE ROW LEVEL SECURITY;
