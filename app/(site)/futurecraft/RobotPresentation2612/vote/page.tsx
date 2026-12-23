import type { Metadata } from 'next';
import Link from 'next/link';
import VoteForm from '@/components/robotVote/VoteForm';
import TestNotice from '@/components/robotVote/TestNotice';
import { fetchWorks } from '@/lib/exhibition/queries';
import { fetchActiveVote, type ActiveVote } from '@/lib/robotVote/active';
import { WORKS_PATH, departmentOf, votePhase, type VoteWork } from '@/lib/robotVote/config';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '投票する | ロボット発表会',
  robots: { index: false, follow: false },
};

export default async function Page() {
  let works: VoteWork[] | null = null;
  let active: ActiveVote | null = null;
  try {
    active = await fetchActiveVote();
    if (active?.phase === 'open' && active.exhibition.status === 'open') {
      works = (await fetchWorks(active.exhibition.id)).map((w) => ({
        id: w.id,
        title: w.title,
        youtubeUrl: w.youtube_url,
        thumbnailUrl: w.thumbnail_url,
        entry: departmentOf(w.course),
      }));
    }
  } catch (error) {
    console.error('[robot vote] 投票ページの作品取得に失敗', error);
  }
  const phase = active?.phase ?? votePhase();

  return (
    <main className="nd-page">
      <section className="nd-hero">
        <div className="container">
          <p className="nd-hero-eyebrow">
            <span className="craft-label">VOTE ・ 投票</span>
          </p>
          {active?.isTest && <TestNotice />}
          {works ? (
            <VoteForm works={works} isTest={!!active?.isTest} />
          ) : (
            <>
              <h1 className="nd-hero-title craft-misprint">投票ページ</h1>
              <p className="rv-phase">
                {phase === 'before' && '投票は1/1（金）からです。'}
                {phase === 'closed' && '投票は1/17（日）で終了しました。結果発表は1/22（金）の予定です。'}
                {phase === 'open' && 'ページを読み込めませんでした。少し時間をおいて、もう一度開いてください。'}
              </p>
              <div className="nd-cta">
                <Link href={WORKS_PATH} className="craft-sticker">作品一覧にもどる</Link>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
