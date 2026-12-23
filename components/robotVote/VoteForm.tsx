'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { extractYouTubeId } from '@/lib/exhibition/youtube';
import {
  COMMENT_MAX,
  DEPARTMENTS,
  NAME_MAX,
  WORKS_PATH,
  type VoteWork,
} from '@/lib/robotVote/config';
import { removeWork, resetBallot, setComment, syncWorks, useBallot } from './useBallot';

type Step = 'edit' | 'confirm' | 'done';

const ERRORS: Record<string, string> = {
  closed: '投票の受付時間が終わりました。',
  work_not_found: '選んだ作品の中に、いまは投票できない作品があります。作品一覧から選び直してください。',
  invalid_input: '入力内容を確認できませんでした。コメントと名前をもう一度見てください。',
};
const ERROR_DEFAULT = '送信できませんでした。書いた内容は残っています。少し時間をおいて、もう一度押してください。';

const departmentLabel = (entry: VoteWork['entry']) => {
  const d = DEPARTMENTS.find((x) => x.id === entry);
  return d ? `${d.mark}${d.name}` : '';
};

const noop = () => () => {};

/** 投票ページ本体：選んだ作品・コメント・名前 → 確認 → 完了 */
export default function VoteForm({ works, isTest }: { works: VoteWork[]; isTest: boolean }) {
  const ballot = useBallot();
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const [step, setStep] = useState<Step>('edit');
  const [name, setName] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (works.length > 0) syncWorks(works);
  }, [works]);

  // 画面が切り替わったら、いちばん上から読めるようにする
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const picked = works.filter((w) => w.id in ballot.picks);
  const commentOf = (id: string) => ballot.comments[id] ?? '';

  const missing: string[] = [];
  for (const w of picked) {
    if (!commentOf(w.id).trim()) missing.push(`「${w.title}」へのコメント`);
  }
  if (!name.trim()) missing.push('あなたの名前');

  async function submit() {
    if (sending || missing.length > 0) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch('/api/robot-vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ballotId: ballot.id,
          name: name.trim(),
          items: picked.map((w) => ({
            workId: w.id,
            comment: commentOf(w.id).trim(),
          })),
        }),
      });
      const json = await res.json().catch(() => null);
      if (!json?.ok) {
        setError(ERRORS[json?.error] ?? ERROR_DEFAULT);
        return;
      }
      resetBallot();
      setName('');
      setStep('done');
    } catch {
      setError(ERROR_DEFAULT);
    } finally {
      setSending(false);
    }
  }

  if (step === 'done') {
    return (
      <>
        <h1 ref={headingRef} tabIndex={-1} className="nd-hero-title craft-misprint rv-heading">投票できました！</h1>
        <p className="rv-phase">
          {isTest ? (
            <>テストの投票、大成功です！ センサーズの5人が、うらでハイタッチしています。<br />この票は、本番の結果には入りません。</>
          ) : (
            <>ありがとうございます。コメントは、作品を作った人に届けます。<br />結果発表は <strong>1/22（金）</strong>の予定です。</>
          )}
        </p>
        <p className="rv-help">家族のほかの人も投票するときは、作品一覧からもう一度選んでください。</p>
        <div className="nd-cta">
          <Link href={WORKS_PATH} className="craft-sticker">作品一覧にもどる</Link>
        </div>
      </>
    );
  }

  if (!hydrated) return <p className="rv-phase">読み込んでいます…</p>;

  if (picked.length === 0) {
    return (
      <>
        <h1 className="nd-hero-title craft-misprint">投票する</h1>
        <p className="rv-phase">まだ作品が選ばれていません。作品一覧で「投票する作品に選ぶ」を押してください。</p>
        <div className="nd-cta">
          <Link href={WORKS_PATH} className="craft-sticker">作品一覧にもどる</Link>
        </div>
      </>
    );
  }

  if (step === 'confirm') {
    return (
      <>
        <h1 ref={headingRef} tabIndex={-1} className="nd-hero-title craft-misprint rv-heading">これで投票する？</h1>
        <p className="rv-help">投票したあとは変えられません。もう一度たしかめてください。</p>
        <ul className="rv-confirm">
          {picked.map((w) => (
            <li key={w.id} className="craft-paper">
              <p className="rv-item-dept">{departmentLabel(w.entry)}</p>
              <p className="rv-confirm-title">{w.title}</p>
              <p className="rv-confirm-comment">{commentOf(w.id)}</p>
            </li>
          ))}
        </ul>
        <p className="rv-confirm-name">{name.trim()}</p>
        <p className="rv-notice">自分の作品以外に投票してくださいね。</p>
        {error && <p role="alert" className="rv-error">{error}</p>}
        <div className="nd-cta">
          <button type="button" className="craft-sticker" disabled={sending} onClick={submit}>
            {sending ? '送っています…' : 'この内容で投票する'}
          </button>
          <button type="button" className="craft-sticker craft-sticker--ghost" disabled={sending} onClick={() => { setError(null); setStep('edit'); }}>
            もどってなおす
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <h1 ref={headingRef} tabIndex={-1} className="nd-hero-title craft-misprint rv-heading">投票する</h1>
      <p className="rv-help">選んだ作品にひとことコメントを書いて、最後に名前を入れてください。</p>
      <p className="rv-notice">自分の作品以外に投票してくださいね。</p>

      <form
        className="rv-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (missing.length === 0) setStep('confirm');
        }}
      >
        {picked.map((w) => {
          const videoId = w.youtubeUrl ? extractYouTubeId(w.youtubeUrl) : null;
          const thumb = videoId ? `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg` : w.thumbnailUrl;
          const commentId = `rv-comment-${w.id}`;
          return (
            <section key={w.id} className="rv-item craft-paper">
              <div className="rv-item-head">
                {thumb && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb} alt="" width={96} height={54} />
                )}
                <div>
                  <p className="rv-item-dept">{departmentLabel(w.entry)}</p>
                  <h2>{w.title}</h2>
                </div>
              </div>

              <label className="rv-label" htmlFor={commentId}>作った人へのコメント</label>
              <textarea
                id={commentId}
                rows={3}
                maxLength={COMMENT_MAX}
                value={commentOf(w.id)}
                onChange={(e) => setComment(w.id, e.target.value)}
                placeholder="いいなと思ったところを書いてね"
              />
              <button type="button" className="rv-remove" onClick={() => removeWork(w.id)}>
                この作品への投票をやめる
              </button>
            </section>
          );
        })}

        <div className="rv-more">
          <Link href={WORKS_PATH} className="nd-back">作品一覧にもどって、ほかの作品も選ぶ</Link>
        </div>

        <section className="rv-item craft-paper">
          <label className="rv-label" htmlFor="rv-name">あなたの名前</label>
          <input
            id="rv-name"
            type="text"
            autoComplete="off"
            maxLength={NAME_MAX}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <p className="rv-small">名前はスタッフの確認だけに使います。作品を作った人には見えません。コメントには、名前や学校名などを書かないでね。</p>
        </section>

        {missing.length > 0 && (
          <div className="rv-missing" id="rv-missing">
            <p>あと、これを入れたら進めます。</p>
            <ul>{missing.map((m) => <li key={m}>{m}</li>)}</ul>
          </div>
        )}
        <div className="nd-cta">
          <button type="submit" className="craft-sticker" disabled={missing.length > 0} aria-describedby={missing.length > 0 ? 'rv-missing' : undefined}>
            確認に進む
          </button>
        </div>
      </form>
    </>
  );
}
