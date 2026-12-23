-- Run once, in the Supabase SQL Editor.
create schema if not exists private;

create table public.staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()) and approved);
$$;
revoke all on function private.is_staff() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_staff() to authenticated;

-- Fixed pages: history, vision and mission, beliefs, Bishop's message
create table public.pages (
  slug text primary key, title text not null, body text not null default '',
  published boolean not null default false
);
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'news' check (kind in ('news','announcement')),
  title text not null, slug text not null unique, summary text, body text not null default '',
  image_path text, published boolean not null default false,
  published_at timestamptz not null default now()
);
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null, starts_at timestamptz not null, ends_at timestamptz,
  venue text, description text, image_path text, published boolean not null default false
);
create table public.people (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('bishop','bishop_wife','official','clergy')),
  full_name text not null, position text, station text, bio text, photo_path text,
  sort_order int not null default 0, published boolean not null default false
);
create table public.archdeaconries (
  id uuid primary key default gen_random_uuid(),
  name text not null unique, published boolean not null default false
);
create table public.churches (
  id uuid primary key default gen_random_uuid(),
  archdeaconry_id uuid references public.archdeaconries(id) on delete set null,
  kind text not null default 'parish' check (kind in ('cathedral','parish')),
  name text not null, town text, address text, priest text, service_times text, phone text,
  image_path text, published boolean not null default false
);
create table public.organisations (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('institution','ministry')),
  name text not null, description text, image_path text, website text,
  published boolean not null default false
);
create table public.resources (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('sermon','pastoral_letter','synod','download')),
  title text not null, description text, youtube_id text, file_path text,
  issued_on date, published boolean not null default false
);
create table public.albums (
  id uuid primary key default gen_random_uuid(),
  title text not null, event_date date, published boolean not null default false
);
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums(id) on delete cascade,
  image_path text not null, caption text, published boolean not null default true
);
-- Contact details and social links, e.g. key 'facebook_url'. Everything here is public.
create table public.settings (key text primary key, value text not null default '');

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 200),
  subject text check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 1 and 5000),
  created_at timestamptz not null default now()
);

create index on public.posts (published_at desc);
create index on public.events (starts_at);
create index on public.churches (archdeaconry_id);
create index on public.photos (album_id);

-- Row Level Security and permissions for all content tables
do $$
declare t text; visible text;
begin
  foreach t in array array['pages','posts','events','people','archdeaconries','churches',
                           'organisations','resources','albums','photos','settings'] loop
    visible := case t
      when 'settings' then 'true'
      when 'posts' then 'published and published_at <= now()'
      when 'photos' then 'published and exists (select 1 from public.albums a where a.id = album_id and a.published)'
      else 'published' end;
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated, service_role', t);
    execute format('create policy "public reads published" on public.%I for select to anon, authenticated using (%s)', t, visible);
    execute format('create policy "staff manage" on public.%I for all to authenticated using ((select private.is_staff())) with check ((select private.is_staff()))', t);
  end loop;
end $$;

-- Staff list: you can see your own row. Changes are made only in the Supabase dashboard.
alter table public.staff enable row level security;
revoke all on public.staff from anon, authenticated;
grant select on public.staff to authenticated;
create policy "read own row" on public.staff for select to authenticated using (user_id = (select auth.uid()));

-- Contact messages: the website's server saves them after a spam check (stage 4).
-- Visitors cannot read them or write to the table directly. Staff can read and delete.
alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from anon, authenticated;
grant select, delete on public.contact_messages to authenticated;
grant insert on public.contact_messages to service_role;
create policy "staff read" on public.contact_messages for select to authenticated using ((select private.is_staff()));
create policy "staff delete" on public.contact_messages for delete to authenticated using ((select private.is_staff()));

-- File storage for images and PDFs
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg','image/png','image/webp','application/pdf']);

create policy "staff manage media" on storage.objects for all to authenticated
  using (bucket_id = 'media' and (select private.is_staff()))
  with check (bucket_id = 'media' and (select private.is_staff()));