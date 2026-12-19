-- طموح: جدول مزامنة ملفات الطلاب.
-- شغّل هذا الملف من Supabase Dashboard > SQL Editor.
-- سياسات RLS تمنع كل مستخدم من قراءة أو تعديل بيانات مستخدم آخر.

create table if not exists public.student_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  profile jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.student_data enable row level security;

drop policy if exists "Students can read their own profile" on public.student_data;
create policy "Students can read their own profile"
on public.student_data
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Students can insert their own profile" on public.student_data;
create policy "Students can insert their own profile"
on public.student_data
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Students can update their own profile" on public.student_data;
create policy "Students can update their own profile"
on public.student_data
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

grant select, insert, update on public.student_data to authenticated;
