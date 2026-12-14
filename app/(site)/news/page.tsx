import type { Metadata } from 'next';
import { MobileContainer } from '@/components/MobileContainer';
import { getEventsBetween, getUpcomingEvents } from '@/lib/googleCalendar';
import NewsClient from '@/components/news/NewsClient';

// 10分ごとに ISR 再検証（カレンダーの変更は最大10分後に反映）
export const revalidate = 600;

export const metadata: Metadata = {
  title: 'お知らせ・活動報告',
  description:
    'CLAFTのイベント予定・申し込みと、KEEPON JOURNALおよびWeekly KEEPONの過去配信アーカイブ。申し込み忘れを防ぐためにぜひご活用ください。',
};

export default async function NewsPage({ searchParams }: {
  searchParams: Promise<{ month?: string; source?: string }>;
}) {
  const { month, source } = await searchParams;
  const target = typeof month === 'string' && /^20\d{2}-(0[1-9]|1[0-2])$/.test(month) ? month : undefined;
  const initialFilter = target && source === 'claft' ? 'claft' : 'keepon';
  const upcoming = getUpcomingEvents();
  // 予定表からは、通常の取得件数に入らない月や終了したイベントも表示する。
  const selected = target && await getEventsBetween(
    new Date(`${target}-01T00:00:00+09:00`),
    new Date(Date.UTC(Number(target.slice(0, 4)), Number(target.slice(5)), 1) - 9 * 3600000)
  );
  const { events, error } = await upcoming;
  if (selected) {
    const ids = new Set(events.map(e => e.source + ':' + e.id));
    events.push(...selected.events.filter(e => !ids.has(e.source + ':' + e.id)));
    events.sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  }

  return (
    <MobileContainer>
      <NewsClient events={events} key={`${target}-${initialFilter}`} initialFilter={initialFilter} fetchError={selected ? selected.error : error} />
    </MobileContainer>
  );
}
