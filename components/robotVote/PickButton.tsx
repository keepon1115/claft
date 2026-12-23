'use client';

import { MAX_PER_DEPARTMENT, type DepartmentId } from '@/lib/robotVote/config';
import { countIn, togglePick, useBallot } from './useBallot';

/** 作品ごとの「投票する作品に選ぶ」ボタン。もう一度押すと取り消せる */
export default function PickButton({
  workId,
  title,
  entry,
}: {
  workId: string;
  title: string;
  entry: DepartmentId;
}) {
  const ballot = useBallot();
  const selected = workId in ballot.picks;
  const full = !selected && countIn(ballot, entry) >= MAX_PER_DEPARTMENT;

  return (
    <div className="rv-pick">
      <button
        type="button"
        className={`craft-sticker rv-pick-button ${selected ? 'craft-sticker--cream' : ''}`}
        aria-label={`「${title}」を投票する作品に選ぶ`}
        aria-pressed={selected}
        disabled={full}
        onClick={() => togglePick(workId, entry)}
      >
        {selected ? '✓ 選択中' : '投票する作品に選ぶ'}
      </button>
      {selected && <p className="rv-pick-note">もう一度押すと、取り消せます。</p>}
      {full && <p className="rv-pick-note">この部門は、もう{MAX_PER_DEPARTMENT}作品選んでいます。変えるときは、どちらかを取り消してください。</p>}
    </div>
  );
}
