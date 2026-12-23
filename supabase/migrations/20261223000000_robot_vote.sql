-- ロボット発表会 2026年12月「キープオン・オリジナルロボットアワード2026」の投票
-- 投票は cast_robot_vote() だけが書き込む（1人分をまとめて保存。途中で失敗したら何も残らない）。
-- 票・投票者名は anon / authenticated から読めない。公開済みの受賞結果だけ anon が読める。

-- 投票用紙（1人の1回の投票）
create table public.robot_vote_ballots (
  id uuid primary key,  -- 画面側で作る。通信の再送があっても同じ票が二重に入らない
  exhibition_id uuid not null references public.exhibitions(id) on delete cascade,
  voter_name text not null check (char_length(btrim(voter_name)) between 1 and 40),
  voter_role text not null check (voter_role in ('student', 'parent', 'staff')),
  viewer_fingerprint text not null,
  excluded boolean not null default false,  -- 二重投票などをスタッフが集計から外す
  created_at timestamptz not null default now()
);
create index robot_vote_ballots_exhibition_idx on public.robot_vote_ballots (exhibition_id, created_at);

-- 票（どの作品を、どの部門で選んだか）
create table public.robot_votes (
  ballot_id uuid not null references public.robot_vote_ballots(id) on delete cascade,
  work_id uuid not null references public.works(id) on delete cascade,
  department smallint not null check (department between 1 and 5),
  comment_id uuid references public.comments(id) on delete set null,
  primary key (ballot_id, work_id, department)
);
create index robot_votes_work_idx on public.robot_votes (work_id);

-- 受賞結果（award: 1〜5=各部門の1位、0=特別賞）。published が true のものだけページに出る
create table public.robot_vote_awards (
  id uuid primary key default gen_random_uuid(),
  exhibition_id uuid not null references public.exhibitions(id) on delete cascade,
  work_id uuid not null references public.works(id) on delete cascade,
  award smallint not null check (award between 0 and 5),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  unique (work_id, award)
);

alter table public.robot_vote_ballots enable row level security;
alter table public.robot_votes enable row level security;
alter table public.robot_vote_awards enable row level security;

revoke all on public.robot_vote_ballots, public.robot_votes, public.robot_vote_awards
  from public, anon, authenticated;
grant select, insert, update, delete
  on public.robot_vote_ballots, public.robot_votes, public.robot_vote_awards to service_role;

grant select on public.robot_vote_awards to anon;
create policy "anon read published robot awards" on public.robot_vote_awards
  for select to anon using (published);

-- 1人分の投票をまとめて保存する。
-- p_items: [{"work_id": "...", "departments": [1,3], "comment": "..."}]
-- 戻り値: 保存したコメントの [{id, body}]（すでに保存済みの投票用紙なら空）
create function public.cast_robot_vote(
  p_ballot_id uuid,
  p_slug text,
  p_name text,
  p_role text,
  p_fingerprint text,
  p_items jsonb
) returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_exhibition uuid;
  v_item jsonb;
  v_work uuid;
  v_comment_id uuid;
  v_comment text;
  v_result jsonb := '[]'::jsonb;
begin
  select id into v_exhibition from exhibitions where slug = p_slug and status = 'open';
  if v_exhibition is null then raise exception 'vote_closed'; end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'vote_invalid';
  end if;

  insert into robot_vote_ballots (id, exhibition_id, voter_name, voter_role, viewer_fingerprint)
  values (p_ballot_id, v_exhibition, btrim(p_name), p_role, p_fingerprint)
  on conflict (id) do nothing;
  if not found then return v_result; end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_work := (v_item->>'work_id')::uuid;
    v_comment := btrim(coalesce(v_item->>'comment', ''));
    if not exists (select 1 from works where id = v_work and exhibition_id = v_exhibition) then
      raise exception 'vote_work_not_found';
    end if;
    if char_length(v_comment) not between 1 and 500
       or jsonb_typeof(v_item->'departments') is distinct from 'array'
       or jsonb_array_length(v_item->'departments') = 0 then
      raise exception 'vote_invalid';
    end if;

    -- 投票者の名前は作者に見せないので、コメントには名前を入れない
    insert into comments (work_id, comment_type, body) values (v_work, 'cheer', v_comment)
    returning id into v_comment_id;

    insert into robot_votes (ballot_id, work_id, department, comment_id)
    select p_ballot_id, v_work, d::smallint, v_comment_id
    from jsonb_array_elements_text(v_item->'departments') as d;

    v_result := v_result || jsonb_build_object('id', v_comment_id, 'body', v_comment);
  end loop;

  if exists (
    select 1 from robot_votes where ballot_id = p_ballot_id group by department having count(*) > 2
  ) then
    raise exception 'vote_too_many';
  end if;

  return v_result;
end;
$$;
revoke all on function public.cast_robot_vote(uuid, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.cast_robot_vote(uuid, text, text, text, text, jsonb) to service_role;

-- 12月の発表会（下書き＝まだページには出ない。/admin/exhibitions で「公開する」を押すと出る）
with e as (
  insert into public.exhibitions (title, slug, theme, status, opens_at, closes_at)
  values ('ロボット発表会 2026年12月', 'robot-2026-12', '自分だけのロボットを作ろう！', 'draft',
          '2027-01-01T00:00:00+09:00', '2027-01-17T23:59:59+09:00')
  returning id
)
insert into public.reaction_types (exhibition_id, emoji, label, sort_order)
select e.id, r.emoji, r.label, r.sort_order from e, (values
  ('👏', 'がんばったね', 1), ('👍', 'いいね', 2), ('😊', 'すてき', 3), ('🤣', 'おもしろい', 4),
  ('😍', 'かわいい', 5), ('😎', 'かっこいい', 6), ('😮', 'びっくり！', 7)
) as r(emoji, label, sort_order);
