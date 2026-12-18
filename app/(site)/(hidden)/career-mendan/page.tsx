import type { Metadata } from 'next';
import { readAvailableSlots, readSettings } from '@/lib/careerInterview/data';
import type { CareerSettings } from '@/lib/careerInterview/settings';
import type { DaySlots } from '@/lib/careerInterview/time';
import { BookingForm } from './BookingForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'キャリア面談のご予約',
  robots: { index: false, follow: false }, // スクール生にLINEでURLを送って使う。検索には出さない
};

export default async function CareerMendanPage() {
  let slots: DaySlots[] | null = null;
  let settings: CareerSettings | null = null;
  try {
    [slots, settings] = await Promise.all([readAvailableSlots(), readSettings()]);
  } catch (error) {
    console.error('[career interview] 予約ページの読み込みに失敗しました', error);
  }

  return (
    <div className="mx-auto w-full max-w-[520px] px-4 pb-24 pt-8 text-ink-900">
      <header className="mb-7">
        <p className="mb-2 text-sm font-bold tracking-wider text-[var(--brand-deep)]">CLAFT</p>
        <h1 className="mb-4 text-[length:var(--text-2xl,1.6rem)] font-bold leading-snug">
          キャリア面談の
          <br />
          日時をお選びください
        </h1>
        <ul className="space-y-1 text-[length:var(--text-sm)] leading-relaxed text-ink-700">
          <li>・面談は30分、Zoomで行います。</li>
          <li>・ご予約は前日まで受け付けています。</li>
          <li>・日時が決まりましたら、LINEでZoomのリンクをお送りします。</li>
          <li>・変更やキャンセルは、LINEでお知らせください。</li>
        </ul>
      </header>

      {slots && settings ? (
        <BookingForm initialSlots={slots} question={settings.question} choices={settings.choices} />
      ) : (
        <p role="alert" className="craft-paper p-5 text-[length:var(--text-base)] leading-relaxed">
          ただいま予約ページを読み込めませんでした。時間をおいて開き直していただくか、LINEでご連絡ください。
        </p>
      )}
    </div>
  );
}
