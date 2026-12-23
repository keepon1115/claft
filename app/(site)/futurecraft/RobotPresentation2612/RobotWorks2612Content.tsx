import { createHash } from 'node:crypto';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ArrowRightDoodle, Underline } from '@/components/craft/HandDrawn';
import CommentSection from '@/components/exhibition/CommentSection';
import LiteYouTube from '@/components/exhibition/LiteYouTube';
import ReactionBar from '@/components/exhibition/ReactionBar';
import BackToTop from '@/components/robotVote/BackToTop';
import OrderSeed from '@/components/robotVote/OrderSeed';
import PickButton from '@/components/robotVote/PickButton';
import TestNotice from '@/components/robotVote/TestNotice';
import VoteBar from '@/components/robotVote/VoteBar';
import {
  fetchReactionTally,
  fetchReactionTypes,
  fetchWorks,
} from '@/lib/exhibition/queries';
import { getAnonClient } from '@/lib/exhibition/supabaseServer';
import type { ReactionTally, Work } from '@/lib/exhibition/types';
import { fetchActiveVote } from '@/lib/robotVote/active';
import {
  DEPARTMENTS,
  MAX_PER_DEPARTMENT,
  departmentOf,
  votePhase,
  type VotePhase,
} from '@/lib/robotVote/config';

/* ============================================================
   ロボット発表会 2026年12月 作品一覧・投票ページ
   - Supabase の exhibitions(slug: robot-2026-12) / works を表示。
     works.course = エントリー部門 / works.genre = シートの番号
   - 部門別に並べ、部門の中の順番は見る人ごとに変える（上の作品だけが有利にならないように）
   - 投票の途中経過はどこにも出さない
============================================================ */

const LINE_COLORS = ['var(--pink)', 'var(--brand)', 'var(--cream)', 'var(--violet)', 'var(--green)'];

type WorkItem = { work: Work; tally: ReactionTally[] };
type Award = { work_id: string; award: number };

async function fetchAwards(exhibitionId: string): Promise<Award[]> {
  // RLS により、管理画面で公開した結果だけが返る。取れなくても作品一覧は表示する
  const { data, error } = await getAnonClient()
    .from('robot_vote_awards')
    .select('work_id, award')
    .eq('exhibition_id', exhibitionId)
    .order('created_at');
  if (error) console.error('[robot vote] 受賞結果の取得に失敗', error);
  return data ?? [];
}

async function load(seed: string) {
  try {
    const active = await fetchActiveVote();
    if (!active) return { items: [], awards: [], phase: votePhase(), isTest: false };
    const { exhibition, phase, isTest } = active;
    const [works, reactionTypes, awards] = await Promise.all([
      fetchWorks(exhibition.id),
      fetchReactionTypes(exhibition.id),
      fetchAwards(exhibition.id),
    ]);
    const tallies = await Promise.all(works.map((w) => fetchReactionTally(w.id, reactionTypes)));
    const order = (id: string) => createHash('sha256').update(seed + id).digest('hex');
    const items = works
      .map((work, i) => ({ work, tally: tallies[i] }))
      .sort((a, b) => order(a.work.id).localeCompare(order(b.work.id)));
    return { items, awards, phase, isTest };
  } catch (error) {
    console.error('[robot vote] 作品一覧の取得に失敗', error);
    return { items: [] as WorkItem[], awards: [] as Award[], phase: votePhase(), isTest: false };
  }
}

function BackLink() {
  return (
    <Link href="/futurecraft/RobotPresentation" className="nd-back">
      <ArrowLeft size={16} />
      ロボット発表会ページに戻る
    </Link>
  );
}

function PhaseNote({ phase }: { phase: VotePhase }) {
  if (phase === 'before') {
    return <p className="rv-phase">投票は <strong>1/1（金）</strong>から！ それまでは作品を見て待っていてね。</p>;
  }
  if (phase === 'closed') {
    return <p className="rv-phase">投票は終了しました。たくさんの投票ありがとうございました！<br />結果発表は <strong>1/22（金）</strong>の予定です。</p>;
  }
  return (
    <div className="rv-howto craft-paper craft-paper--warm">
      <h2 className="rv-howto-title">投票のしかた</h2>
      <ol className="rv-howto-list">
        <li>動画を見て、気に入った作品の「投票する作品に選ぶ」を押す（1部門{MAX_PER_DEPARTMENT}作品まで。全部の部門で選ばなくてもOK）</li>
        <li>「投票に進む」から、コメントと名前を書いて投票する</li>
      </ol>
      <p className="rv-howto-note">自分の作品以外に投票してくださいね。</p>
      <p className="rv-howto-period">投票期間：1/1（金）〜1/17（日）</p>
    </div>
  );
}

function DepartmentsImage() {
  const src = '/assets/futurecraft/robot-2612/departments.webp';
  return (
    <figure className="rv-departments">
      <a href={src} target="_blank" rel="noopener">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={`5つの部門の紹介。${DEPARTMENTS.map((d) => `${d.mark}${d.name}`).join('、')}`} width={2000} height={1116} />
      </a>
      <figcaption>画像を押すと、大きく見られます</figcaption>
    </figure>
  );
}

function Awards({ awards, items }: { awards: Award[]; items: WorkItem[] }) {
  const title = (id: string) => items.find((i) => i.work.id === id)?.work.title;
  const groups = [
    ...DEPARTMENTS.map((d) => ({ key: d.id as number, label: `${d.mark}${d.name} 1位` })),
    { key: 0, label: '特別賞' },
  ]
    .map((g) => ({ ...g, winners: awards.filter((a) => a.award === g.key && title(a.work_id)) }))
    .filter((g) => g.winners.length > 0);
  if (groups.length === 0) return null;
  return (
    <section className="nd-section">
      <div className="container">
        <div className="rv-awards craft-paper craft-paper--warm">
          <span className="craft-tape craft-tape--cream" aria-hidden="true" />
          <h2 className="rv-awards-title craft-misprint">結果発表</h2>
          <dl>
            {groups.map((g) => (
              <div key={g.key} className="rv-award">
                <dt>{g.label}</dt>
                {g.winners.map((w) => (
                  <dd key={w.work_id}>
                    <a href={`#work-${w.work_id}`}>{title(w.work_id)}</a>
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function WorkCard({ item, phase, isTest }: { item: WorkItem; phase: VotePhase; isTest: boolean }) {
  const { work, tally } = item;
  const entry = departmentOf(work.course);
  return (
    <article id={`work-${work.id}`} className="rp-work nd-course-anchor reveal">
      <div className="nd-exhibit-head">
        <h3 className="nd-exhibit-title">{work.title}</h3>
      </div>

      {work.youtube_url && (
        <div className="nd-exhibit-video">
          <LiteYouTube url={work.youtube_url} title={work.title} />
        </div>
      )}

      {!work.youtube_url && work.thumbnail_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="rv-test-photo" src={work.thumbnail_url} alt="" width={960} height={540} loading="lazy" />
      )}
      {isTest && work.author_intro && <p className="rv-test-line">{work.author_intro}</p>}

      {phase === 'open' && entry && <PickButton workId={work.id} title={work.title} entry={entry} />}

      <div className="rv-cheer">
        {phase === 'open' && (
          <p className="rv-cheer-note">ここから下のリアクションとコメントは、投票には入りません。</p>
        )}
        {tally.length > 0 && <ReactionBar workId={work.id} initialCounts={tally} variant="picker" />}
        <div style={{ marginTop: 14 }}>
          <CommentSection workId={work.id} />
        </div>
      </div>
    </article>
  );
}

export default async function RobotWorks2612Content({ seed }: { seed: string }) {
  const { items, awards, phase, isTest } = await load(seed);
  const live = items.length > 0;
  const sections = DEPARTMENTS.map((d) => ({
    ...d,
    items: items.filter((i) => departmentOf(i.work.course) === d.id),
  }));
  const others = items.filter((i) => departmentOf(i.work.course) === null);

  return (
    <main className="nd-page">
      <OrderSeed seed={seed} />
      <section className="nd-hero">
        <div className="container">
          <p className="nd-hero-eyebrow">
            <span className="craft-label">WORKS ・ 作品一覧</span>
          </p>
          <h1 className="nd-hero-title craft-misprint">
            自分だけの
            <br />
            ロボットを作ろう！
          </h1>
          <p className="rv-award-name">キープオン･オリジナルロボットアワード2026</p>

          {live ? (
            <>
              {isTest && <TestNotice />}
              {awards.length === 0 && <PhaseNote phase={phase} />}
              <DepartmentsImage />
              <nav className="rv-index" aria-label="部門へ移動">
                {sections.map((s) => (
                  <a key={s.id} href={`#dept-${s.id}`}>
                    <span>{s.mark}{s.name}（{s.items.length}）</span>
                    <span className="rv-index-go">作品へ</span>
                  </a>
                ))}
              </nav>
            </>
          ) : (
            <>
              <p className="rv-phase">ただいま作品の準備中です。投票は <strong>1/1（金）</strong>からの予定です。楽しみに待っていてね！</p>
              <DepartmentsImage />
            </>
          )}

          <div className="nd-cta">
            <BackLink />
          </div>
        </div>
      </section>

      <Awards awards={awards} items={items} />

      {live &&
        sections.map((s, i) => (
          <section key={s.id} id={`dept-${s.id}`} className="nd-section nd-course-anchor">
            <div className="container">
              <div className="rp-course-head reveal">
                <h2 className="rv-dept-heading">{s.mark}{s.name}</h2>
                <Underline variant={((i % 3) + 1) as 1 | 2 | 3} className="rp-course-line craft-draw" style={{ color: LINE_COLORS[i] }} />
                <p className="rv-dept-catch">{s.catch}</p>
                <p className="rv-dept-point">審査ポイント：{s.point}</p>
              </div>
              {s.items.length > 0 ? (
                <div className="rp-works">
                  {s.items.map((item) => <WorkCard key={item.work.id} item={item} phase={phase} isTest={isTest} />)}
                </div>
              ) : (
                <p className="nd-tt-note" style={{ textAlign: 'center' }}>この部門のエントリー作品はまだありません。</p>
              )}
            </div>
          </section>
        ))}

      {others.length > 0 && (
        <section className="nd-section">
          <div className="container">
            <div className="rp-course-head"><h2 className="rv-dept-heading">そのほかの作品</h2></div>
            <div className="rp-works">
              {others.map((item) => <WorkCard key={item.work.id} item={item} phase={phase} isTest={isTest} />)}
            </div>
          </div>
        </section>
      )}

      <section className="nd-section nd-section--last">
        <div className="container">
          <div className="nd-cta">
            <Link href="/futurecraft/RobotPresentation" className="craft-sticker craft-sticker--ghost">
              ロボット発表会ページに戻る
              <ArrowRightDoodle width={24} />
            </Link>
          </div>
        </div>
      </section>

      {live && (
        <div className="rv-dock">
          <BackToTop />
          {phase === 'open' && <VoteBar works={items.map((i) => ({ id: i.work.id, entry: departmentOf(i.work.course) }))} />}
        </div>
      )}
    </main>
  );
}
