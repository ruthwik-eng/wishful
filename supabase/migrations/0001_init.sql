 -- Create wishes table
 create table wishes (
   id uuid primary key default gen_random_uuid(),
   slug text unique not null,              -- short random public token, e.g. nanoid(12), NOT sequential
   creator_id uuid references auth.users(id) not null,
   recipient_name text not null,
   from_name text not null,
   message text not null,
   theme text default 'playful',
   primary_color text,
   accent_color text,
   cover_photo_path text,                  -- hero photo of the recipient
   music_path text,
   event_date date,
   is_published boolean default true,
   created_at timestamptz default now()
 );
 
 -- Create wish_photos table
 create table wish_photos (
   id uuid primary key default gen_random_uuid(),
   wish_id uuid references wishes(id) on delete cascade,
   storage_path text not null,
   caption text,
   sort_order int default 0
 );
 
 -- Create wish_notes table
 create table wish_notes (
   id uuid primary key default gen_random_uuid(),
   wish_id uuid references wishes(id) on delete cascade,
   author_name text not null,
   note text not null check (char_length(note) <= 300),
   honeypot text check (honeypot is null), -- database-level honeypot: must remain empty to bypass check
   created_at timestamptz default now()
 );
 
 -- Enable Row Level Security (RLS)
 alter table wishes enable row level security;
 alter table wish_photos enable row level security;
 alter table wish_notes enable row level security;
 
 -- RLS Policies for wishes table
 create policy "Wishes: Public select by published slug" on wishes
   for select
   using (is_published = true);
 
 create policy "Wishes: Creator has all privileges" on wishes
   for all
   to authenticated
   using (creator_id = auth.uid())
   with check (creator_id = auth.uid());
 
 -- RLS Policies for wish_photos table
 create policy "Wish Photos: Public select if parent is published" on wish_photos
   for select
   using (
     exists (
       select 1 from wishes 
       where wishes.id = wish_photos.wish_id 
       and wishes.is_published = true
     )
   );
 
 create policy "Wish Photos: Creator has all privileges" on wish_photos
   for all
   to authenticated
   using (
     exists (
       select 1 from wishes 
       where wishes.id = wish_photos.wish_id 
       and wishes.creator_id = auth.uid()
     )
   )
   with check (
     exists (
       select 1 from wishes 
       where wishes.id = wish_photos.wish_id 
       and wishes.creator_id = auth.uid()
     )
   );
 
 -- RLS Policies for wish_notes table
 create policy "Wish Notes: Public select if parent is published" on wish_notes
   for select
   using (
     exists (
       select 1 from wishes 
       where wishes.id = wish_notes.wish_id 
       and wishes.is_published = true
     )
   );
 
 create policy "Wish Notes: Public insert if parent is published" on wish_notes
   for insert
   with check (
     exists (
       select 1 from wishes 
       where wishes.id = wish_notes.wish_id 
       and wishes.is_published = true
     )
   );
 
 create policy "Wish Notes: Creator can delete notes" on wish_notes
   for delete
   to authenticated
   using (
     exists (
       select 1 from wishes 
       where wishes.id = wish_notes.wish_id 
       and wishes.creator_id = auth.uid()
     )
   );
 
 -- Storage bucket configuration for wish-media
 -- Note: inserting bucket directly; on conflict do nothing
 insert into storage.buckets (id, name, public) 
 values ('wish-media', 'wish-media', true)
 on conflict (id) do nothing;
 
 -- RLS Policies for storage objects in wish-media bucket
 create policy "Storage: Public read access for wish-media" on storage.objects
   for select
   using (bucket_id = 'wish-media');
 
 create policy "Storage: Authenticated insert access for wish-media" on storage.objects
   for insert
   to authenticated
   with check (bucket_id = 'wish-media');
 
 create policy "Storage: Authenticated update access for wish-media" on storage.objects
   for update
   to authenticated
   using (bucket_id = 'wish-media')
   with check (bucket_id = 'wish-media');
 
 create policy "Storage: Authenticated delete access for wish-media" on storage.objects
   for delete
   to authenticated
   using (bucket_id = 'wish-media');
 