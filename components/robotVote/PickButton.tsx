'use client';

import { useState } from 'react';
import { DEPARTMENTS, type DepartmentId } from '@/lib/robotVote/config';
import DepartmentButtons from './DepartmentButtons';
import { useBallot } from './useBallot';

/** 作品ごとの「投票する作品に選ぶ」ボタン。押すと部門を選べる */
export default function PickButton({
  workId,
  title,
  entry,
}: {
  workId: string;
  title: string;
  entry: DepartmentId | null;
}) {
  const ballot = useBallot();
  const [open, setOpen] = useState(false);
  const mine = ballot.picks[workId] ?? [];
  const marks = DEPARTMENTS.filter((d) => mine.includes(d.id)).map((d) => d.mark).join('');
  const panelId = `rv-panel-${workId}`;

  return (
    <div className="rv-pick">
      <button
        type="button"
        className={`craft-sticker rv-pick-button ${mine.length > 0 ? 'craft-sticker--cream' : ''}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        {mine.length > 0 ? `✓ ${marks}で選択中（変える）` : '投票する作品に選ぶ'}
      </button>
      {open && (
        <div id={panelId} className="rv-panel">
          <p className="rv-panel-title">どの部門で投票する？</p>
          <DepartmentButtons workId={workId} title={title} entry={entry} />
          <button type="button" className="rv-close" onClick={() => setOpen(false)}>
            {mine.length > 0 ? 'これでOK' : 'とじる'}
          </button>
        </div>
      )}
    </div>
  );
}
