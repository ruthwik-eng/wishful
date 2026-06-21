-- Migration: Fix RLS and Types for Firebase Auth Integration
-- Drop UUID constraint and reference to auth.users, and open up RLS for anonymous clients using Firebase Auth.

-- 1. Ensure occasion and occasion_meta columns exist (in case 0002 was not run)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='wishes' AND column_name='occasion') THEN
        ALTER TABLE wishes ADD COLUMN occasion TEXT NOT NULL DEFAULT 'birthday'
          CHECK (occasion IN ('birthday','anniversary','mothers_day','fathers_day','custom'));
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='wishes' AND column_name='occasion_meta') THEN
        ALTER TABLE wishes ADD COLUMN occasion_meta JSONB NOT NULL DEFAULT '{}'::jsonb;
    END IF;
END $$;

-- 2. Drop the foreign key constraint on creator_id (since it references auth.users(id) which requires Supabase Auth)
ALTER TABLE wishes DROP CONSTRAINT IF EXISTS wishes_creator_id_fkey;

-- 3. Change creator_id type from UUID to TEXT to hold Firebase 28-character UIDs
ALTER TABLE wishes ALTER COLUMN creator_id TYPE TEXT;

-- 4. Enable Row Level Security (just to be sure)
ALTER TABLE wishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE wish_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE wish_notes ENABLE ROW LEVEL SECURITY;

-- 5. Re-create RLS Policies to allow anonymous public access (since the app connects using the anon key and uses Firebase Auth)

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Wishes: Public select by published slug" ON wishes;
DROP POLICY IF EXISTS "Wishes: Creator has all privileges" ON wishes;
DROP POLICY IF EXISTS "Wish Photos: Public select if parent is published" ON wish_photos;
DROP POLICY IF EXISTS "Wish Photos: Creator has all privileges" ON wish_photos;
DROP POLICY IF EXISTS "Wish Notes: Public select if parent is published" ON wish_notes;
DROP POLICY IF EXISTS "Wish Notes: Public insert if parent is published" ON wish_notes;
DROP POLICY IF EXISTS "Wish Notes: Creator can delete notes" ON wish_notes;

-- Create open public policies for wishes table
CREATE POLICY "Wishes: Allow public read" ON wishes
  FOR SELECT USING (true);

CREATE POLICY "Wishes: Allow public insert" ON wishes
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Wishes: Allow public update" ON wishes
  FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Wishes: Allow public delete" ON wishes
  FOR DELETE USING (true);

-- Create open public policies for wish_photos table
CREATE POLICY "Wish Photos: Allow public read" ON wish_photos
  FOR SELECT USING (true);

CREATE POLICY "Wish Photos: Allow public insert" ON wish_photos
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Wish Photos: Allow public update" ON wish_photos
  FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Wish Photos: Allow public delete" ON wish_photos
  FOR DELETE USING (true);

-- Create open public policies for wish_notes (guestbook comments)
CREATE POLICY "Wish Notes: Allow public read" ON wish_notes
  FOR SELECT USING (true);

CREATE POLICY "Wish Notes: Allow public insert" ON wish_notes
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Wish Notes: Allow public delete" ON wish_notes
  FOR DELETE USING (true);

-- 6. Setup Storage policies for wish-media bucket
-- Drop old storage policies
DROP POLICY IF EXISTS "Storage: Public read access for wish-media" ON storage.objects;
DROP POLICY IF EXISTS "Storage: Authenticated insert access for wish-media" ON storage.objects;
DROP POLICY IF EXISTS "Storage: Authenticated update access for wish-media" ON storage.objects;
DROP POLICY IF EXISTS "Storage: Authenticated delete access for wish-media" ON storage.objects;

-- Create open public storage policies
CREATE POLICY "Storage: Allow public select" ON storage.objects
  FOR SELECT USING (bucket_id = 'wish-media');

CREATE POLICY "Storage: Allow public insert" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'wish-media');

CREATE POLICY "Storage: Allow public update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'wish-media') WITH CHECK (bucket_id = 'wish-media');

CREATE POLICY "Storage: Allow public delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'wish-media');
