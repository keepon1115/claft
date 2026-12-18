-- キャリア面談の予約システム
-- 運用: 候補の時間帯(career_windows)を管理画面から出す → 生徒が15分刻みで開始時刻を選ぶ
-- 1件の予約 = 面談30分 + 延長に備えた15分。この45分は他の予約と重ならない（DBで保証）。
-- 読み書きはすべてサーバー（service role）経由。anon / authenticated からは直接触れない。

-- 候補の時間帯（例: 2027-01-12 16:00〜18:00）
create table public.career_windows (
  id uuid primary key default gen_random_uuid(),
  day date not null,
  start_time time not null,
  end_time time not null check (end_time > start_time),
  created_at timestamptz not null default now(),
  unique (day, start_time, end_time)
);
create index career_windows_day_idx on public.career_windows (day);

-- 予約と手動の枠止め
create table public.career_bookings (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'booking' check (kind in ('booking', 'block')),
  status text not null default 'active' check (status in ('active', 'cancelled')),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  -- 他の予約を入れられない終わりの時刻（予約は ends_at + 15分、枠止めは ends_at と同じ）
  blocked_until timestamptz not null check (blocked_until >= ends_at),
  student_name text check (kind = 'block' or char_length(btrim(student_name)) between 1 and 40),
  note_choice text check (note_choice is null or char_length(note_choice) <= 80),
  note_text text check (note_text is null or char_length(note_text) <= 400),
  memo text check (memo is null or char_length(memo) <= 200),
  calendar_event_id text,
  created_at timestamptz not null default now(),
  cancelled_at timestamptz,
  -- 同時に2人が同じ時間を押しても、片方だけが保存される
  constraint career_bookings_no_overlap exclude using gist (
    tstzrange(starts_at, blocked_until) with &&
  ) where (status = 'active')
);
create index career_bookings_starts_idx on public.career_bookings (starts_at);

-- 設定（1行だけ）。null の項目はコード側の初期値を使う
create table public.career_settings (
  id integer primary key check (id = 1),
  question text check (question is null or char_length(question) <= 120),
  choices jsonb check (choices is null or jsonb_typeof(choices) = 'array'),
  zoom_url text check (zoom_url is null or char_length(zoom_url) <= 500),
  templates jsonb not null default '{}'::jsonb check (jsonb_typeof(templates) = 'object'),
  updated_at timestamptz not null default now()
);
insert into public.career_settings (id) values (1);

alter table public.career_windows enable row level security;
alter table public.career_bookings enable row level security;
alter table public.career_settings enable row level security;

revoke all on public.career_windows, public.career_bookings, public.career_settings
  from public, anon, authenticated;
grant select, insert, update, delete on public.career_windows, public.career_bookings
  to service_role;
grant select, update on public.career_settings to service_role;
