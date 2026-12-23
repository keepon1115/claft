import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminUser } from '@/lib/exhibition/adminAuth';
import { getServiceClient } from '@/lib/exhibition/supabaseServer';
import { DEPARTMENTS, VOTER_ROLES, VOTE_SLUG, WORKS_PATH, departmentOf, votePhase } from '@/lib/robotVote/config';
import { fetchActiveVote } from '@/lib/robotVote/active';
import { maybeSamePerson, normalizeName } from '@/lib/robotVote/nameCheck';
import { ConfirmSubmit } from '../career-interview/client-parts';
import { addAward, removeAward, setExcluded, setPublished } from './actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'ロボット投票 管理' };

const card = 'rounded-2xl border border-black/10 bg-white p-5';
const h2 = 'mb-3 text-lg font-bold';
const input = 'min-h-11 max-w-full rounded-lg border border-black/20 bg-white px-3 text-sm';
const PAGE_SIZE = 1000;

interface WorkRow { id: string; title: string; author_nickname: string; course: string | null; genre: string | null }
interface BallotRow {
  id: string;
  voter_name: string;
  voter_role: string;
  viewer_fingerprint: string;
  excluded: boolean;
  created_at: string;
  robot_votes: { work_id: string; department: number; comments: { body: string } | null }[];
}
interface AwardRow { id: string; work_id: string; award: number; published: boolean }

async function load() {
  const db = getServiceClient();
  const active = await fetchActiveVote();
  const exhibition = await db.from('exhibitions').select('id, status').eq('slug', active?.exhibition.slug ?? VOTE_SLUG).single();
  if (exhibition.error) throw exhibition.error;
  const id = exhibition.data.id;
  const [works, awards] = await Promise.all([
    db.from('works').select('id, title, author_nickname, course, genre').eq('exhibition_id', id).order('created_at'),
    db.from('robot_vote_awards').select('id, work_id, award, published').eq('exhibition_id', id).order('award'),
  ]);
  if (works.error) throw works.error;
  if (awards.error) throw awards.error;

  // Supabase は1回で1000件までしか返さないので、全部そろうまで読む（票の数え漏れ防止）
  const ballots: BallotRow[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await db
      .from('robot_vote_ballots')
      .select('id, voter_name, voter_role, viewer_fingerprint, excluded, created_at, robot_votes(work_id, department, comments(body))')
      .eq('exhibition_id', id)
      .order('created_at', { ascending: false })
      .order('id')
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    ballots.push(...(data as unknown as BallotRow[]));
    if (data.length < PAGE_SIZE) break;
  }
  return { isTest: active?.isTest ?? false, status: exhibition.data.status as string, works: works.data as WorkRow[], awards: awards.data as AwardRow[], ballots };
}

export default async function RobotVoteAdminPage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  if (!(await getAdminUser())) redirect('/admin/login');
  const { msg } = await searchParams;
  let data: Awaited<ReturnType<typeof load>>;
  try {
    data = await load();
  } catch (error) {
    console.error('[robot vote] 管理画面の読み込みに失敗', error);
    return (
      <p role="alert" className={card}>
        読み込めませんでした。Supabaseで supabase/migrations/20261223000000_robot_vote.sql を実行したか確認してください。
      </p>
    );
  }
  const { isTest, status, works, awards, ballots } = data;
  const workOf = new Map(works.map((w) => [w.id, w]));
  const label = (w?: WorkRow) => (w ? `${w.title}（${w.author_nickname}）` : '不明な作品');
  const counted = ballots.filter((b) => !b.excluded);

  const tally = new Map<string, number>();
  for (const b of counted) for (const v of b.robot_votes) {
    const key = `${v.department}:${v.work_id}`;
    tally.set(key, (tally.get(key) ?? 0) + 1);
  }
  const ranking = (dept: number) =>
    works
      .map((w) => ({ work: w, votes: tally.get(`${dept}:${w.id}`) ?? 0 }))
      .filter((r) => r.votes > 0)
      .sort((a, b) => b.votes - a.votes);

  const names = new Map<string, number>();
  const devices = new Map<string, number>();
  for (const b of counted) {
    const n = normalizeName(b.voter_name);
    names.set(n, (names.get(n) ?? 0) + 1);
    devices.set(b.viewer_fingerprint, (devices.get(b.viewer_fingerprint) ?? 0) + 1);
  }
  const checks = (b: BallotRow) => {
    const out: string[] = [];
    if (!b.excluded && (names.get(normalizeName(b.voter_name)) ?? 0) > 1) out.push('同じ名前の投票がほかにもあります');
    const own = [...new Set(b.robot_votes.map((v) => v.work_id))]
      .map((id) => workOf.get(id))
      .filter((w): w is WorkRow => !!w && maybeSamePerson(b.voter_name, w.author_nickname));
    if (own.length > 0) out.push(`自分の作品かもしれません：${own.map((w) => w.title).join('、')}`);
    return out;
  };
  const sorted = [...ballots].sort((a, b) => Number(checks(b).length > 0) - Number(checks(a).length > 0));
  const published = awards.some((a) => a.published);
  const phase = { before: '投票開始前', open: '投票受付中', closed: '投票終了' }[isTest ? 'open' : votePhase()];

  return (
    <div className="space-y-8 text-[#1F1810]">
      <div>
        <h1 className="mb-1 text-lg font-bold">ロボット発表会 2026年12月の投票</h1>
        <p className="text-sm">
          {phase} ・ ページは{status === 'draft' ? '非公開（下書き）' : '公開中'} ・ 投票した人 {counted.length}人
          {ballots.length > counted.length && `（ほかに集計から外した票 ${ballots.length - counted.length}人分）`}
        </p>
        <Link href={WORKS_PATH} target="_blank" className="text-sm underline">作品一覧ページを開く</Link>
      </div>
      {isTest && (
        <p className="rounded-lg bg-[var(--cream)] px-4 py-3 text-sm font-bold">
          いまはテスト作品の投票を表示しています。本番の発表会を公開すると、本番の投票に切り替わります。テストの票は本番に入りません。
        </p>
      )}
      {msg && <p role="status" className="rounded-lg bg-[var(--cream)] px-4 py-3 text-sm font-bold">{msg}</p>}

      <section>
        <h2 className={h2}>部門ごとの得票</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {DEPARTMENTS.map((d) => {
            const rows = ranking(d.id);
            return (
              <div key={d.id} className={card}>
                <h3 className="mb-2 text-sm font-bold">{d.mark}{d.name}</h3>
                {rows.length === 0 && <p className="text-sm">まだ票がありません。</p>}
                <ol className="space-y-1 text-sm">
                  {rows.map((r) => (
                    <li key={r.work.id} className={`flex gap-3 ${r.votes === rows[0].votes ? 'font-bold' : ''}`}>
                      <span className="w-12 shrink-0 text-right tabular-nums">{r.votes}票</span>
                      <span className="min-w-0">
                        {label(r.work)}
                        {departmentOf(r.work.course) !== d.id && <span className="ml-1 text-xs font-normal">※別の部門でエントリー</span>}
                      </span>
                    </li>
                  ))}
                </ol>
                {rows.length > 1 && rows[0].votes === rows[1].votes && (
                  <p className="mt-2 text-xs font-bold text-[#B43A1D]">1位が同票です。スタッフで決めてください。</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className={card}>
        <h2 className={h2}>受賞作品と結果発表</h2>
        <ul className="mb-4 space-y-2 text-sm">
          {awards.length === 0 && <li>まだ登録がありません。</li>}
          {awards.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-3">
              <span className="font-bold">{a.award === 0 ? '特別賞' : `${DEPARTMENTS[a.award - 1].mark}${DEPARTMENTS[a.award - 1].name} 1位`}</span>
              <span>{label(workOf.get(a.work_id))}</span>
              <form action={removeAward.bind(null, a.id)}><button type="submit" className="min-h-11 text-xs underline">外す</button></form>
            </li>
          ))}
        </ul>
        <form action={addAward} className="flex flex-wrap items-end gap-3 border-t border-black/10 pt-4">
          <label className="flex flex-col gap-1 text-xs">賞
            <select name="award" required defaultValue="" className={input}>
              <option value="" disabled>選んでください</option>
              {DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{d.mark}{d.name} 1位</option>)}
              <option value="0">特別賞</option>
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-xs">作品
            <select name="workId" required defaultValue="" className={input}>
              <option value="" disabled>選んでください</option>
              {works.map((w) => <option key={w.id} value={w.id}>{label(w)}</option>)}
            </select>
          </label>
          <button type="submit" className="min-h-11 rounded-full bg-[#1F1810] px-5 text-sm font-bold text-white">追加</button>
        </form>
        {awards.length > 0 && (
          <form action={setPublished.bind(null, !published)} className="mt-5 border-t border-black/10 pt-4">
            <p className="mb-3 text-sm">{published ? '結果はページに公開中です。' : '結果はまだページに出ていません。'}</p>
            <ConfirmSubmit
              confirmText={published ? '結果を非公開に戻しますか？' : '受賞結果をページに公開しますか？'}
              label={published ? '非公開に戻す' : '結果を公開する'}
              className="min-h-11 rounded-full bg-[#B43A1D] px-5 text-sm font-bold text-white"
            />
          </form>
        )}
      </section>

      <section>
        <h2 className={h2}>投票した人</h2>
        <p className="mb-4 text-sm">「要確認」を上に並べています。同じ名前や、作った人と同じ名前の投票です。漢字とひらがなの違いは見つけられません。</p>
        <div className="space-y-3">
          {ballots.length === 0 && <p className={`${card} text-sm`}>まだ投票がありません。</p>}
          {sorted.map((b) => {
            const flags = checks(b);
            const byWork = new Map<string, { depts: number[]; comment: string }>();
            for (const v of b.robot_votes) {
              const e = byWork.get(v.work_id) ?? { depts: [], comment: v.comments?.body ?? '' };
              e.depts.push(v.department);
              byWork.set(v.work_id, e);
            }
            const sameDevice = devices.get(b.viewer_fingerprint) ?? 0;
            return (
              <details key={b.id} className={`${card} ${b.excluded ? 'opacity-60' : ''}`}>
                <summary className="cursor-pointer text-sm">
                  <span className="font-bold">{b.voter_name}</span>
                  （{VOTER_ROLES.find((r) => r.id === b.voter_role)?.label}）
                  {new Date(b.created_at).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })}
                  {b.excluded && <span className="ml-2 font-bold">集計から外しています</span>}
                  {flags.length > 0 && <span className="ml-2 font-bold text-[#B43A1D]">要確認：{flags.join('／')}</span>}
                </summary>
                <ul className="mt-3 space-y-2 text-sm">
                  {[...byWork].map(([id, v]) => (
                    <li key={id}>
                      <span className="font-bold">{v.depts.sort().map((d) => DEPARTMENTS[d - 1].mark).join('')} {label(workOf.get(id))}</span>
                      <p className="whitespace-pre-wrap">{v.comment}</p>
                    </li>
                  ))}
                </ul>
                {sameDevice > 1 && <p className="mt-3 text-xs">同じ端末から{sameDevice}人分の投票があります（家族や教室の端末なら問題ありません）。</p>}
                <form action={setExcluded.bind(null, b.id, !b.excluded)} className="mt-3">
                  <button type="submit" className="min-h-11 rounded-full border border-black/30 px-4 text-sm font-bold">
                    {b.excluded ? '集計に戻す' : 'この人の票を集計から外す'}
                  </button>
                </form>
              </details>
            );
          })}
        </div>
      </section>
    </div>
  );
}
