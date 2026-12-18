// キャリア面談の時間計算（すべて日本時間・夏時間なしの固定 +09:00）
// 1件 = 面談30分 + 延長に備えた15分。開始は15分刻み。予約は前日まで。

export const SLOT_STEP_MIN = 15;
export const INTERVIEW_MIN = 30;
export const BUFFER_MIN = 15;

const MIN = 60 * 1000;
const JST_OFFSET = 9 * 60 * MIN;
const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

export type CareerWindow = { id: string; day: string; start_time: string; end_time: string };
export type Occupied = { starts_at: string; blocked_until: string };
export type DaySlots = { day: string; times: string[] };

/** 日本時間の今日（YYYY-MM-DD） */
export function jstToday(now = new Date()): string {
  return new Date(now.getTime() + JST_OFFSET).toISOString().slice(0, 10);
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** "16:00:00" / "16:00" → 960 */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function fromMinutes(total: number): string {
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** 日本時間の日付と時刻 → 実時刻 */
export function jstInstant(day: string, hhmm: string): Date {
  return new Date(`${day}T${hhmm.slice(0, 5)}:00+09:00`);
}

/** 予約を受け付ける最初の日（＝明日。前日まで受付） */
export function firstBookableDay(now = new Date()): string {
  return addDays(jstToday(now), 1);
}

/** 候補の時間帯から、まだ選べる開始時刻を日ごとに並べる */
export function availableSlots(windows: CareerWindow[], occupied: Occupied[], now = new Date()): DaySlots[] {
  const first = firstBookableDay(now);
  const ranges = occupied.map((o) => [Date.parse(o.starts_at), Date.parse(o.blocked_until)] as const);
  const byDay = new Map<string, Set<number>>();

  for (const w of windows) {
    if (w.day < first) continue;
    const end = toMinutes(w.end_time);
    for (let m = toMinutes(w.start_time); m + INTERVIEW_MIN <= end; m += SLOT_STEP_MIN) {
      const start = jstInstant(w.day, fromMinutes(m)).getTime();
      const until = start + (INTERVIEW_MIN + BUFFER_MIN) * MIN;
      if (ranges.some(([s, u]) => start < u && s < until)) continue;
      if (!byDay.has(w.day)) byDay.set(w.day, new Set());
      byDay.get(w.day)!.add(m);
    }
  }

  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, set]) => ({ day, times: [...set].sort((a, b) => a - b).map(fromMinutes) }));
}

/** "2027-01-12" → "1月12日（火）" */
export function formatDay(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日（${WEEKDAYS[d.getUTCDay()]}）`;
}

/** 実時刻 → 日本時間の { day, time } */
export function toJstParts(iso: string | Date): { day: string; time: string } {
  const s = new Date(new Date(iso).getTime() + JST_OFFSET).toISOString();
  return { day: s.slice(0, 10), time: s.slice(11, 16) };
}

/** 面談の開始時刻 → "1月12日（火）16:15〜16:45" */
export function formatSlot(startIso: string | Date): string {
  const { day, time } = toJstParts(startIso);
  return `${formatDay(day)}${time}〜${fromMinutes(toMinutes(time) + INTERVIEW_MIN)}`;
}
