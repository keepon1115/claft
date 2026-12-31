import type { Metadata } from 'next';
import { getEventsBetween } from '@/lib/googleCalendar';
import { SCHEDULE } from '@/lib/schoolSchedule';
import SchoolScheduleClient from '@/components/news/SchoolScheduleClient';

// 10分ごとに再検証（カレンダーの変更は最大10分後に反映）
export const revalidate = 600;

export const metadata: Metadata = {
  title: 'スクール予定表 2027年',
  description:
    'エジソンアカデミー本校（エジソン・CLAFT／自考力・FirstSTEAM）の授業日・お休み・イベントをまとめた、2027年のスクール予定表です。',
};

/** 予定の日付（YYYY-MM-DD）を、終日予定は終わりの前日まで並べて返す */
function eventDays(start: string, end: string | undefined, allDay: boolean): string[] {
  const s = start.slice(0, 10);
  if (!allDay || !end) return [s];
  const out: string[] = [];
  const d = new Date(`${s}T00:00:00Z`);
  const e = new Date(`${end.slice(0, 10)}T00:00:00Z`);
  while (d < e && out.length < 60) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out.length ? out : [s];
}

export default async function SchoolSchedulePage() {
  const first = SCHEDULE.months[0];
  const last = SCHEDULE.months[SCHEDULE.months.length - 1];
  const [ly, lm] = last.split('-').map(Number);
  const { events } = await getEventsBetween(
    new Date(`${first}-01T00:00:00+09:00`),
    new Date(Date.UTC(ly, lm, 1) - 9 * 3600 * 1000)
  );

  const closed: Record<string, string> = { ...SCHEDULE.closed };
  const marks: Record<'keepon' | 'claft', Record<string, string[]>> = { keepon: {}, claft: {} };
  for (const ev of events) {
    const title = ev.title.trim();
    const days = eventDays(ev.start, ev.end, ev.allDay);
    if (ev.source === 'keepon' && ev.allDay && title.startsWith('休校')) {
      const reason = title.replace(/^休校[（(]?/, '').replace(/[）)]$/, '');
      for (const d of days) closed[d] = closed[d] || reason || '休み';
      continue;
    }
    for (const d of days) (marks[ev.source][d] ??= []).push(title);
  }

  return (
    <SchoolScheduleClient
      months={SCHEDULE.months}
      courseDates={SCHEDULE.courses}
      closed={closed}
      events={marks}
      notes={SCHEDULE.notes}
    />
  );
}
