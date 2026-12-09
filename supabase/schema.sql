create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text not null,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  type text not null check (type in ('lost', 'found')),
  title text not null check (char_length(title) between 1 and 80),
  category_id text not null,
  category text not null,
  location text not null,
  lost_date date not null,
  description text not null check (char_length(description) between 1 and 500),
  contact text not null check (char_length(contact) between 1 and 120),
  owner_name text not null,
  emoji text not null default '📦',
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  status text not null default 'pending' check (status in ('pending', 'approved', 'resolved', 'rejected', 'hidden')),
  item_state text not null default 'active' check (item_state in ('active', 'found')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.listings drop constraint if exists listings_status_check;
alter table public.listings
  add constraint listings_status_check
  check (status in ('pending', 'approved', 'resolved', 'rejected', 'hidden'));

create index if not exists listings_status_created_at_idx on public.listings(status, created_at desc);
create index if not exists listings_owner_created_at_idx on public.listings(owner_id, created_at desc);

insert into public.listings (
  id, type, title, category_id, category, location, lost_date, description, contact,
  owner_name, emoji, status, created_at
) values
  ('00000000-0000-4000-8000-000000000001', 'lost', 'Ví vải màu xanh lá', 'wallet-money', 'Ví/Tiền', 'Thư viện', '2026-11-25', 'Mình làm rơi ví vải xanh lá, bên trong có thẻ xe buýt và một tấm ảnh nhỏ. Có thể rơi ở khu bàn đọc tầng 2. Nếu bạn nhặt được, nhắn mình với nhé!', 'linh.nguyen@sv.truong.edu.vn', 'Linh Nguyễn', '👛', 'approved', '2026-11-25T09:30:00Z'),
  ('00000000-0000-4000-8000-000000000002', 'found', 'Bình nước giữ nhiệt', 'other', 'Khác', 'Sân trường', '2026-11-25', 'Nhặt được bình nước màu kem gần ghế đá dưới cây phượng sau giờ thể dục. Mình đang giữ ở phòng Đoàn, bạn nào mất hãy mô tả thêm đặc điểm để nhận lại nha.', 'doantruong@truong.edu.vn', 'Minh Anh', '🧴', 'approved', '2026-11-25T08:15:00Z'),
  ('00000000-0000-4000-8000-000000000003', 'lost', 'Tai nghe không dây màu trắng', 'electronics', 'Điện thoại/Thiết bị', 'Căn tin', '2026-11-24', 'Mình để quên hộp tai nghe màu trắng ở căn tin vào giờ trưa. Hộp có dán một sticker hình quả dâu ở mặt sau. Ai thấy cho mình xin tin nhé.', 'thao.pham@sv.truong.edu.vn', 'Thảo Phạm', '🎧', 'approved', '2026-11-24T11:40:00Z'),
  ('00000000-0000-4000-8000-000000000004', 'found', 'Thẻ sinh viên', 'student-card', 'Thẻ SV/CCCD', 'Nhà xe', '2026-11-24', 'Nhặt được một thẻ sinh viên ở khu nhà xe B. Mình đã gửi bảo vệ nhà xe. Bạn nào bị mất có thể liên hệ và mô tả đúng thông tin trên thẻ để nhận lại.', 'Bảo vệ nhà xe B', 'Bảo vệ nhà xe', '💳', 'approved', '2026-11-24T07:20:00Z'),
  ('00000000-0000-4000-8000-000000000005', 'lost', 'Sổ tay bìa nâu', 'books-supplies', 'Sách vở/Dụng cụ', 'Phòng học', '2026-11-23', 'Sổ tay bìa da màu nâu, có ghi tên Mai ở trang đầu. Mình có thể đã để quên ở phòng học A203. Ai nhặt được cho mình xin lại, cảm ơn nhiều!', 'mai.vo@sv.truong.edu.vn', 'Mai Võ', '📔', 'approved', '2026-11-23T14:10:00Z'),
  ('00000000-0000-4000-8000-000000000006', 'found', 'Ô gấp màu vàng', 'other', 'Khác', 'Hành lang', '2026-11-23', 'Mình nhặt được một chiếc ô gấp màu vàng ở hành lang khu A sau cơn mưa. Hiện đang để ở quầy trực văn phòng khoa.', 'vanphongkhoa@truong.edu.vn', 'Văn phòng khoa', '☂️', 'approved', '2026-11-23T10:05:00Z'),
  ('00000000-0000-4000-8000-000000000007', 'found', 'Chùm chìa khóa nhỏ', 'keys', 'Chìa khóa', 'Thư viện', '2026-11-26', 'Chùm chìa khóa có móc khóa hình ngôi sao, nhặt gần quầy mượn sách. Nhắn mình để xác nhận nhé.', 'thu.tran@sv.truong.edu.vn', 'Thu Trần', '🔑', 'approved', '2026-11-26T03:24:00Z')
on conflict (id) do nothing;

create table if not exists public.listing_reads (
  user_id uuid not null references auth.users(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  listing_id uuid references public.listings(id) on delete set null,
  kind text not null check (kind in ('approved', 'rejected')),
  title text not null,
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_created_at_idx on public.notifications(user_id, created_at desc);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    lower(new.email),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1))
  )
  on conflict (id) do update
  set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute function public.handle_new_auth_user();

create or replace function public.guard_listing_updates()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if new.owner_id is distinct from old.owner_id then
      raise exception 'Listing owner cannot be changed';
    end if;
    if new.status is distinct from old.status then
      if old.owner_id is distinct from (select auth.uid())
        or not (
          (old.status = 'approved' and new.status = 'resolved')
          or (old.status = 'resolved' and new.status = 'approved')
        ) then
        raise exception 'Only an admin can change a listing moderation status';
      end if;
    elsif old.status = 'approved' and old.item_state <> 'found' and new.item_state = 'found' then
      new.status = 'resolved';
    elsif old.status = 'resolved' and old.item_state = 'found' and new.item_state = 'active' then
      new.status = 'approved';
    elsif old.status <> 'approved' and old.status <> 'resolved'
      and new.item_state is distinct from old.item_state then
      raise exception 'Only approved listings can change item state';
    end if;
    if new.status = 'resolved' then
      new.item_state = 'found';
    elsif old.status = 'resolved' and new.status = 'approved' then
      new.item_state = 'active';
    end if;
  elsif new.status = 'resolved' then
    new.item_state = 'found';
  elsif old.status = 'resolved' and new.status = 'approved' then
    new.item_state = 'active';
  end if;
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists listings_guard_updates on public.listings;
create trigger listings_guard_updates
before update on public.listings
for each row execute function public.guard_listing_updates();

create or replace function public.notify_listing_approved()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'pending' and new.status = 'approved' and new.owner_id is not null then
    insert into public.notifications (user_id, listing_id, kind, title, message)
    values (new.owner_id, new.id, 'approved', 'Tin đăng đã được duyệt', 'Tin "' || new.title || '" đã xuất hiện trên bảng tin.');
  end if;
  return new;
end;
$$;

drop trigger if exists listings_notify_approved on public.listings;
create trigger listings_notify_approved
after update of status on public.listings
for each row execute function public.notify_listing_approved();

create or replace function public.notify_listing_rejected()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'pending' and new.status = 'rejected' and old.owner_id is not null then
    insert into public.notifications (user_id, listing_id, kind, title, message)
    values (old.owner_id, old.id, 'rejected', 'Tin đăng chưa được duyệt', 'Tin "' || old.title || '" đã bị từ chối.');
  end if;
  return new;
end;
$$;

drop trigger if exists listings_notify_rejected on public.listings;
create trigger listings_notify_rejected
after update of status on public.listings
for each row execute function public.notify_listing_rejected();

create or replace function public.notify_listing_deleted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.owner_id is not null and public.is_admin() then
    insert into public.notifications (user_id, listing_id, kind, title, message)
    values (old.owner_id, old.id, 'rejected', 'Tin đăng đã bị xóa', 'Tin "' || old.title || '" đã bị xóa bởi quản trị viên.');
  end if;
  return old;
end;
$$;

drop trigger if exists listings_notify_deleted on public.listings;
create trigger listings_notify_deleted
before delete on public.listings
for each row execute function public.notify_listing_deleted();

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_reads enable row level security;
alter table public.notifications enable row level security;

drop policy if exists profiles_read_own on public.profiles;
create policy profiles_read_own on public.profiles
for select to authenticated using (id = (select auth.uid()));

drop policy if exists listings_read_public_or_related on public.listings;
drop policy if exists listings_read_public_or_owner on public.listings;
drop policy if exists listings_read_admin_all on public.listings;
create policy listings_read_public_or_owner on public.listings
for select to anon, authenticated
using (status in ('approved', 'resolved') or owner_id = (select auth.uid()));

create policy listings_read_admin_all on public.listings
for select to authenticated
using (public.is_admin());

drop policy if exists listings_insert_as_pending_owner on public.listings;
create policy listings_insert_as_pending_owner on public.listings
for insert to authenticated
with check (owner_id = (select auth.uid()) and status = 'pending');

drop policy if exists listings_update_owner_or_admin on public.listings;
create policy listings_update_owner_or_admin on public.listings
for update to authenticated
using (owner_id = (select auth.uid()) or public.is_admin())
with check (owner_id = (select auth.uid()) or public.is_admin());

drop policy if exists listings_delete_owner_or_admin on public.listings;
drop policy if exists listings_delete_admin_only on public.listings;
create policy listings_delete_admin_only on public.listings
for delete to authenticated
using (public.is_admin());

drop policy if exists listing_reads_read_own on public.listing_reads;
create policy listing_reads_read_own on public.listing_reads
for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists listing_reads_insert_own on public.listing_reads;
create policy listing_reads_insert_own on public.listing_reads
for insert to authenticated with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.listings
    where id = listing_id and status in ('approved', 'resolved')
  )
);

drop policy if exists notifications_read_own on public.notifications;
create policy notifications_read_own on public.notifications
for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own on public.notifications
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

grant select on public.profiles to authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.listings to anon;
grant select, insert, update, delete on public.listings to authenticated;
grant select, insert on public.listing_reads to authenticated;
grant select, update on public.notifications to authenticated;
grant usage on schema storage to anon, authenticated;
grant select on storage.objects to anon, authenticated;
grant insert, update, delete on storage.objects to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-images', 'listing-images', false, 8388608, array['image/jpeg'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists listing_images_public_read on storage.objects;
drop policy if exists listing_images_read_visible_listings on storage.objects;
create policy listing_images_read_visible_listings on storage.objects
for select to anon, authenticated
using (
  bucket_id = 'listing-images'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = (select auth.uid())::text
    or exists (
      select 1
      from public.listings as listing
      where listing.id::text = (storage.foldername(name))[2]
        and listing.owner_id::text = (storage.foldername(name))[1]
        and listing.status in ('approved', 'resolved')
    )
  )
);

drop policy if exists listing_images_owner_upload on storage.objects;
create policy listing_images_owner_upload on storage.objects
for insert to authenticated
with check (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists listing_images_owner_update on storage.objects;
create policy listing_images_owner_update on storage.objects
for update to authenticated
using (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists listing_images_owner_delete on storage.objects;
create policy listing_images_owner_delete on storage.objects
for delete to authenticated
using (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

alter table public.listings replica identity full;
alter table public.listing_reads replica identity full;
alter table public.notifications replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.listings;
exception
  when duplicate_object then null;
end;
$$;

do $$
begin
  alter publication supabase_realtime add table public.listing_reads;
exception
  when duplicate_object then null;
end;
$$;

do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception
  when duplicate_object then null;
end;
$$;

-- After creating your account in Lostedu, grant it admin access:
-- update public.profiles set role = 'admin' where email = 'you@school.edu';
