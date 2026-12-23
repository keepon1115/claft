'use client';

import { DEPARTMENTS, MAX_PER_DEPARTMENT, type DepartmentId } from '@/lib/robotVote/config';
import { countIn, toggleDepartment, useBallot } from './useBallot';

/** 5部門の選択ボタン。作品一覧と投票ページで共用 */
export default function DepartmentButtons({
  workId,
  title,
  entry,
  keepEmpty = false,
}: {
  workId: string;
  title: string;
  entry: DepartmentId | null;
  keepEmpty?: boolean;
}) {
  const ballot = useBallot();
  const mine = ballot.picks[workId] ?? [];

  return (
    <div className="rv-depts" role="group" aria-label={`「${title}」に投票する部門`}>
      {DEPARTMENTS.map((d) => {
        const selected = mine.includes(d.id);
        const full = !selected && countIn(ballot, d.id) >= MAX_PER_DEPARTMENT;
        return (
          <button
            key={d.id}
            type="button"
            className="rv-dept"
            aria-pressed={selected}
            disabled={full}
            onClick={() => toggleDepartment(workId, d.id, keepEmpty)}
          >
            <span className="rv-dept-check" aria-hidden="true">{selected ? '✓' : ''}</span>
            <span className="rv-dept-name">{d.mark}{d.name}</span>
            {full ? (
              <span className="rv-dept-tag">{MAX_PER_DEPARTMENT}作品えらび済み</span>
            ) : entry === d.id ? (
              <span className="rv-dept-tag rv-dept-tag--entry">おすすめ</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
