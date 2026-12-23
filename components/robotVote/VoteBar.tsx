'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { VOTE_PATH } from '@/lib/robotVote/config';
import { keepOnly, useBallot } from './useBallot';

/** 画面下に出る「〇作品を選択中｜投票に進む」。1つ選ぶまでは出さない */
export default function VoteBar({ workIds }: { workIds: string[] }) {
  const ballot = useBallot();
  useEffect(() => {
    if (workIds.length > 0) keepOnly(workIds);
  }, [workIds]);
  const count = workIds.filter((id) => (ballot.picks[id] ?? []).length > 0).length;
  if (count === 0) return null;
  return (
    <div className="rv-bar">
      <p className="rv-bar-count" role="status">
        <strong>{count}</strong>作品を選択中
      </p>
      <Link href={VOTE_PATH} className="craft-sticker rv-bar-link">
        投票に進む
      </Link>
    </div>
  );
}
