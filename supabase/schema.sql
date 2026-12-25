-- Chi Tiêu — schema cho Supabase.
-- Cách dùng: Supabase Dashboard → SQL Editor → dán toàn bộ file này → Run.
-- Chạy lại nhiều lần vẫn an toàn, không mất dữ liệu.

-- ───────────────────────── Bảng giao dịch ─────────────────────────
create table if not exists public.transactions (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  type        text        not null,
  amount      bigint      not null,               -- đơn vị: đồng
  category    text        not null,
  note        text        not null default '',
  occurred_on date        not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.transactions
  drop constraint if exists transactions_amount_check,
  drop constraint if exists transactions_note_check,
  drop constraint if exists transactions_category_check;

alter table public.transactions
  add constraint transactions_amount_check
    check (amount > 0 and amount <= 999999999999),
  add constraint transactions_note_check
    check (char_length(note) <= 200),
  -- Danh mục phải khớp với loại. Danh sách này đi đôi với src/lib/categories.ts
  add constraint transactions_category_check check (
    (type = 'expense' and category in
      ('food', 'transport', 'shopping', 'bills', 'entertainment', 'health', 'other'))
    or
    (type = 'income' and category in
      ('salary', 'bonus', 'investment', 'other'))
  );

create index if not exists transactions_user_date_idx
  on public.transactions (user_id, occurred_on desc, created_at desc);

-- ───────────────────────── Ngân sách tháng ─────────────────────────
-- Mỗi dòng có hiệu lực từ tháng đó cho tới khi có dòng mới hơn.
-- amount = 0 nghĩa là tắt ngân sách kể từ tháng đó.
create table if not exists public.budgets (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  month      date        not null,
  amount     bigint      not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, month)
);

alter table public.budgets
  drop constraint if exists budgets_amount_check,
  drop constraint if exists budgets_month_check;

alter table public.budgets
  add constraint budgets_amount_check check (amount >= 0 and amount <= 999999999999),
  add constraint budgets_month_check  check (extract(day from month) = 1);

-- ───────────────────────── updated_at ─────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists transactions_set_updated_at on public.transactions;
create trigger transactions_set_updated_at
  before update on public.transactions
  for each row execute function public.set_updated_at();

drop trigger if exists budgets_set_updated_at on public.budgets;
create trigger budgets_set_updated_at
  before update on public.budgets
  for each row execute function public.set_updated_at();

-- ───────────────────────── Tổng theo ngày ─────────────────────────
-- security_invoker: view chạy với quyền của người gọi nên vẫn tuân theo RLS.
create or replace view public.daily_totals
with (security_invoker = true) as
select
  user_id,
  occurred_on,
  type,
  category,
  sum(amount)::bigint as total
from public.transactions
group by user_id, occurred_on, type, category;

-- ───────────────────────── Row Level Security ─────────────────────────
alter table public.transactions enable row level security;
alter table public.budgets      enable row level security;

drop policy if exists "transactions: chủ sở hữu" on public.transactions;
create policy "transactions: chủ sở hữu" on public.transactions
  for all to authenticated
  using      ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "budgets: chủ sở hữu" on public.budgets;
create policy "budgets: chủ sở hữu" on public.budgets
  for all to authenticated
  using      ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Chỉ người đã đăng nhập mới được chạm vào dữ liệu.
revoke all on public.transactions, public.budgets, public.daily_totals from anon, authenticated;
grant select, insert, update, delete on public.transactions, public.budgets to authenticated;
grant select on public.daily_totals to authenticated;
