'use client';

import { useSyncExternalStore } from 'react';
import { MAX_PER_DEPARTMENT, VOTE_SLUG, type DepartmentId } from '@/lib/robotVote/config';

/**
 * 選んだ作品と書きかけのコメント。この端末（localStorage）に残し、ページを閉じても続きから再開できる。
 * 名前は残さない（家族で同じ端末を使うため）。
 */
export interface Ballot {
  /** 送信のたびに変わる番号。通信の再送で二重に入るのを防ぐ */
  id: string;
  picks: Record<string, DepartmentId[]>;
  comments: Record<string, string>;
}

const KEY = `robot-vote:${VOTE_SLUG}`;
const EMPTY: Ballot = { id: '', picks: {}, comments: {} };
const listeners = new Set<() => void>();
let current: Ballot | null = null;

function newId(): string {
  // crypto.randomUUID は http:// の確認環境で使えないことがある
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function load(): Ballot {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (saved?.id && saved.picks && saved.comments) return saved as Ballot;
  } catch {
    /* 壊れていたら新しく始める */
  }
  return { id: newId(), picks: {}, comments: {} };
}

function getSnapshot(): Ballot {
  return (current ??= load());
}

function save(next: Ballot) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* 保存できない設定でも、ページを開いている間は使える */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    current = null; // 別のタブで変わった
    listener();
  };
  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function useBallot(): Ballot {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

export function countIn(ballot: Ballot, department: DepartmentId): number {
  return Object.values(ballot.picks).filter((d) => d.includes(department)).length;
}

/** ページにない作品（テスト用など）の選択を捨てる。残すと、見えない作品が部門の2枠を使ってしまう */
export function keepOnly(workIds: string[]) {
  const ballot = getSnapshot();
  const keep = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).filter(([id]) => workIds.includes(id)));
  const picks = keep(ballot.picks);
  const comments = keep(ballot.comments);
  if (Object.keys(picks).length === Object.keys(ballot.picks).length && Object.keys(comments).length === Object.keys(ballot.comments).length) return;
  save({ ...ballot, picks, comments });
}

/** keepEmpty: 投票ページでは、部門を選び直す途中で作品が一覧から消えないようにする */
export function toggleDepartment(workId: string, department: DepartmentId, keepEmpty = false) {
  const ballot = getSnapshot();
  const mine = ballot.picks[workId] ?? [];
  const has = mine.includes(department);
  if (!has && countIn(ballot, department) >= MAX_PER_DEPARTMENT) return;
  const next = has ? mine.filter((d) => d !== department) : [...mine, department].sort();
  const picks = { ...ballot.picks, [workId]: next };
  if (next.length === 0 && !keepEmpty) delete picks[workId];
  save({ ...ballot, picks });
}

export function removeWork(workId: string) {
  const ballot = getSnapshot();
  const picks = { ...ballot.picks };
  const comments = { ...ballot.comments };
  delete picks[workId];
  delete comments[workId];
  save({ ...ballot, picks, comments });
}

export function setComment(workId: string, body: string) {
  const ballot = getSnapshot();
  save({ ...ballot, comments: { ...ballot.comments, [workId]: body } });
}

/** 投票が終わったら空にする（同じ端末で次の人が投票できる） */
export function resetBallot() {
  save({ id: newId(), picks: {}, comments: {} });
}
