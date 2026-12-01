-- 한마디와 끝난 인생 기록(2026-12-01). 브라우저는 DB에 직접 붙지 않고 서버(app/api)만 DATABASE_URL로 쓴다.
-- 그래서 anon, authenticated 역할에는 아무 권한도 주지 않고 RLS만 켜 둔다(정책 없음 = 막힘).

create table public.notes (
  id bigint generated always as identity primary key,
  text text not null check (char_length(text) between 2 and 40),
  seed bigint not null,
  basis text not null check (basis in ('births', 'pop')),
  death_age int not null check (death_age between 0 and 130),
  title text not null,
  region text not null,
  run_key text not null unique,
  device text not null,
  reports int not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index notes_recent on public.notes (created_at desc) where not hidden;
create index notes_device_day on public.notes (device, created_at);

create table public.plays (
  id bigint generated always as identity primary key,
  run_key text not null unique,
  death_age int not null check (death_age between 0 and 130),
  title text not null,
  region text not null,
  created_at timestamptz not null default now()
);
create index plays_recent on public.plays (created_at desc);
create index plays_title on public.plays (title);

create table public.note_reports (
  note_id bigint not null references public.notes (id) on delete cascade,
  device text not null,
  created_at timestamptz not null default now(),
  primary key (note_id, device)
);

alter table public.notes enable row level security;
alter table public.plays enable row level security;
alter table public.note_reports enable row level security;
revoke all on public.notes, public.plays, public.note_reports from anon, authenticated;
