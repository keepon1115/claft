-- ロボット発表会 2026年12月のコメントだけを、Supabaseの画面で見るための一覧（見る専用）
-- 元データは comments のまま（承認・書き出し・作者ページと共通）。投票者名が入るので外部には見せない。
create view public.robot_vote_comments with (security_invoker = true) as
select
  c.created_at at time zone 'Asia/Tokyo' as "日時",
  case when b.id is null then 'ふつうのコメント' else '投票' end as "種類",
  coalesce(b.voter_name, c.viewer_nickname) as "書いた人",
  w.course as "部門",
  w.title as "作品名",
  c.body as "コメント",
  case c.status::text when 'approved' then '承認済み' when 'rejected' then '非承認' else '承認待ち' end as "承認",
  coalesce(b.excluded, false) as "集計から外した票",
  c.id as comment_id
from public.comments c
join public.works w on w.id = c.work_id
join public.exhibitions e on e.id = w.exhibition_id and e.slug = 'robot-2026-12'
left join public.robot_votes v on v.comment_id = c.id
left join public.robot_vote_ballots b on b.id = v.ballot_id
order by c.created_at desc;

revoke all on public.robot_vote_comments from public, anon, authenticated;
grant select on public.robot_vote_comments to service_role;
