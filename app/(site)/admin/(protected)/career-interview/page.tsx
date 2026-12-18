import type { Metadata } from 'next';
import Link from 'next/link';
import { getServiceClient } from '@/lib/exhibition/supabaseServer';
import { readSettings, type BookingRow } from '@/lib/careerInterview/data';
import { bookingPageUrl, fillTemplate, TEMPLATE_KEYS, TEMPLATE_LABELS, type CareerSettings } from '@/lib/careerInterview/settings';
import { addDays, firstBookableDay, formatDay, formatSlot, jstInstant, jstToday, toJstParts, type CareerWindow } from '@/lib/careerInterview/time';
import { isCareerCalendarConfigured } from '@/lib/googleCalendarWrite';
import { addBlock, addWindows, cancelBooking, deleteWindow, removeBlock, retryCalendar, saveSettings } from './actions';
import { ConfirmSubmit, CopyButton } from './client-parts';

export const metadata: Metadata = { title: 'キャリア面談 管理' };

const card = 'rounded-2xl border border-black/10 bg-white p-5';
const h2 = 'mb-4 text-xl font-bold';
const input = 'min-h-11 rounded-lg border border-black/20 bg-white px-3 text-sm';
const primary = 'inline-flex min-h-11 items-center rounded-full bg-[var(--brand)] px-5 text-sm font-bold text-white hover:bg-[var(--brand-deep)]';
const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

function hm(iso: string) {
  return toJstParts(iso).time;
}

async function load() {
  const db = getServiceClient();
  const todayStart = jstInstant(jstToday(), '00:00').toISOString();
  const [settings, windows, active, cancelled] = await Promise.all([
    readSettings(),
    db.from('career_windows').select('id, day, start_time, end_time').gte('day', jstToday()).order('day').order('start_time'),
    db.from('career_bookings').select('*').eq('status', 'active').gte('starts_at', todayStart).order('starts_at'),
    db.from('career_bookings').select('*').eq('status', 'cancelled').eq('kind', 'booking')
      .gte('cancelled_at', new Date(Date.now() - 30 * 86400_000).toISOString()).order('cancelled_at', { ascending: false }).limit(20),
  ]);
  for (const r of [windows, active, cancelled]) if (r.error) throw r.error;
  return {
    settings,
    windows: windows.data as CareerWindow[],
    bookings: (active.data as BookingRow[]).filter((b) => b.kind === 'booking'),
    blocks: (active.data as BookingRow[]).filter((b) => b.kind === 'block'),
    cancelled: cancelled.data as BookingRow[],
  };
}

export default async function CareerInterviewAdminPage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  let data: Awaited<ReturnType<typeof load>>;
  try {
    data = await load();
  } catch (error) {
    console.error('[career interview] 管理画面の読み込みに失敗', error);
    return (
      <p role="alert" className={card}>
        読み込めませんでした。Supabaseに career_* テーブルがあるか（supabase/migrations/20261218000000_career_interview.sql）を確認してください。
      </p>
    );
  }
  const { settings, windows, bookings, blocks, cancelled } = data;
  const calendarReady = isCareerCalendarConfigured();
  const pageUrl = bookingPageUrl();
  const from = firstBookableDay();

  return (
    <section className="space-y-10 text-[#1F1810]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--brand)] pb-4">
        <h1 className="text-2xl font-bold sm:text-3xl">キャリア面談</h1>
        <Link href="/career-mendan" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-full border border-black/20 bg-white px-4 text-sm font-bold hover:underline">
          予約ページを開く
        </Link>
      </header>

      {msg && <p role="status" className="rounded-xl bg-[rgb(var(--brand-rgb)/0.12)] p-4 text-sm font-bold">{msg}</p>}
      {!calendarReady && (
        <p className="rounded-xl bg-[rgb(var(--cream-rgb)/0.35)] p-4 text-sm leading-relaxed">
          Googleカレンダーへの書き込みが未設定です。予約は保存されますが、カレンダーには載りません。
          手順は docs/CAREER_INTERVIEW_SETUP.md にあります。
        </p>
      )}

      {/* ご案内 */}
      <div className={card}>
        <h2 className={h2}>スクール生へのご案内</h2>
        <p className="mb-3 break-all text-sm">{pageUrl}</p>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={pageUrl} label="URLをコピー" />
          <CopyButton text={fillTemplate(settings.templates.invite, {})} label="案内のLINE文面をコピー" />
        </div>
      </div>

      {/* 予約一覧 */}
      <div id="bookings">
        <h2 className={h2}>予約（今日から）　{bookings.length}件</h2>
        {bookings.length === 0 ? (
          <p className={card}>まだ予約はありません。</p>
        ) : (
          <ul className="space-y-3">
            {bookings.map((b) => {
              const when = formatSlot(b.starts_at);
              const vars = { name: b.student_name ?? '', when, zoomUrl: settings.zoomUrl };
              return (
                <li key={b.id} className={card}>
                  <div className="mb-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="text-lg font-bold">{when}</span>
                    <span className="text-lg">{b.student_name}さん</span>
                    <span className="text-xs text-black/50">延長の余白 〜{hm(b.blocked_until)}</span>
                  </div>
                  {(b.note_choice || b.note_text) && (
                    <p className="mb-3 whitespace-pre-wrap rounded-lg bg-[#FFF8EC] p-3 text-sm leading-relaxed">
                      {[b.note_choice, b.note_text].filter(Boolean).join('\n')}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <CopyButton text={fillTemplate(settings.templates.confirm, vars)} label="確定とZoomの文面" />
                    <CopyButton text={fillTemplate(settings.templates.reminder, vars)} label="前日リマインドの文面" />
                    <CopyButton text={fillTemplate(settings.templates.cancel, vars)} label="キャンセル受付の文面" />
                    {b.calendar_event_id ? (
                      <span className="text-xs text-black/50">カレンダー登録済み</span>
                    ) : (
                      <form action={retryCalendar}>
                        <input type="hidden" name="id" value={b.id} />
                        <button type="submit" className="inline-flex min-h-10 items-center rounded-full bg-[rgb(var(--cream-rgb)/0.6)] px-3 text-xs font-bold">
                          カレンダーに登録
                        </button>
                      </form>
                    )}
                    <form action={cancelBooking} className="ml-auto">
                      <input type="hidden" name="id" value={b.id} />
                      <ConfirmSubmit label="キャンセルにする" confirmText={`${b.student_name}さん（${when}）の予約をキャンセルします。カレンダーの予定も消えます。よろしいですか？`} />
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {cancelled.length > 0 && (
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-black/60">最近キャンセルした予約（30日以内）</summary>
            <ul className="mt-2 space-y-1 pl-4">
              {cancelled.map((b) => (
                <li key={b.id}>{formatSlot(b.starts_at)}　{b.student_name}さん</li>
              ))}
            </ul>
          </details>
        )}
      </div>

      {/* 候補 */}
      <div id="windows" className="space-y-4">
        <h2 className={h2}>候補の日時</h2>
        <form action={addWindows} className={`${card} space-y-4`}>
          <p className="text-sm leading-relaxed text-black/70">
            例：毎週火・木の16:00〜18:00を2週間分。開始は15分刻みで、面談30分が収まる時刻まで選べます（16:00〜18:00なら最後は17:30開始）。
            1件の予約のあと15分は、延長に備えて次の予約が入りません。
          </p>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <input type="date" name="from" defaultValue={from} required className={input} aria-label="期間のはじまり" />
            <span>から</span>
            <input type="date" name="to" defaultValue={addDays(from, 13)} required className={input} aria-label="期間のおわり" />
            <span>まで</span>
          </div>
          <fieldset className="flex flex-wrap gap-3 text-sm">
            <legend className="mb-2 font-bold">曜日</legend>
            {WEEKDAYS.map((w, i) => (
              <label key={w} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-black/15 px-3">
                <input type="checkbox" name="weekdays" value={i} /> {w}
              </label>
            ))}
          </fieldset>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <input type="time" name="start" defaultValue="16:00" step={900} required className={input} aria-label="はじまり" />
            <span>〜</span>
            <input type="time" name="end" defaultValue="18:00" step={900} required className={input} aria-label="おわり" />
            <button type="submit" className={primary}>候補を追加</button>
          </div>
        </form>
        <WindowList windows={windows} />
      </div>

      {/* 枠止め */}
      <div id="blocks" className="space-y-4">
        <h2 className={h2}>枠止め</h2>
        <form action={addBlock} className={`${card} flex flex-wrap items-center gap-2 text-sm`}>
          <input type="date" name="day" defaultValue={from} required className={input} aria-label="日にち" />
          <input type="time" name="start" step={900} required className={input} aria-label="はじまり" />
          <span>〜</span>
          <input type="time" name="end" step={900} required className={input} aria-label="おわり" />
          <input type="text" name="memo" maxLength={200} placeholder="メモ（自分だけに見えます）" className={`${input} min-w-48 flex-1`} />
          <button type="submit" className={primary}>枠止めする</button>
        </form>
        {blocks.length > 0 && (
          <ul className="space-y-2">
            {blocks.map((b) => (
              <li key={b.id} className={`${card} flex flex-wrap items-center gap-3 py-3 text-sm`}>
                <span className="font-bold">{formatDay(toJstParts(b.starts_at).day)}{hm(b.starts_at)}〜{hm(b.ends_at)}</span>
                {b.memo && <span className="text-black/60">{b.memo}</span>}
                <form action={removeBlock} className="ml-auto">
                  <input type="hidden" name="id" value={b.id} />
                  <button type="submit" className="text-xs underline">外す</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 設定 */}
      <SettingsForm settings={settings} />
    </section>
  );
}

function WindowList({ windows }: { windows: CareerWindow[] }) {
  if (windows.length === 0) return <p className={card}>これからの候補はまだありません。</p>;
  const byDay = new Map<string, CareerWindow[]>();
  for (const w of windows) byDay.set(w.day, [...(byDay.get(w.day) ?? []), w]);
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {[...byDay.entries()].map(([day, list]) => (
        <li key={day} className={`${card} py-3 text-sm`}>
          <span className="mr-2 font-bold">{formatDay(day)}</span>
          {list.map((w) => (
            <form key={w.id} action={deleteWindow} className="mr-3 inline-flex items-center gap-1">
              <input type="hidden" name="id" value={w.id} />
              <span>{w.start_time.slice(0, 5)}〜{w.end_time.slice(0, 5)}</span>
              <ConfirmSubmit
                label="×"
                confirmText={`${formatDay(day)} ${w.start_time.slice(0, 5)}〜${w.end_time.slice(0, 5)} の候補を消します。入っている予約は残ります。`}
                className="inline-flex size-8 items-center justify-center rounded-full text-black/40 hover:bg-black/5 hover:text-[#B03A1E]"
              />
            </form>
          ))}
        </li>
      ))}
    </ul>
  );
}

function SettingsForm({ settings }: { settings: CareerSettings }) {
  return (
    <form id="settings" action={saveSettings} className={`${card} space-y-5`}>
      <h2 className={h2}>設定</h2>
      <label className="block text-sm">
        <span className="mb-1 block font-bold">事前の質問</span>
        <input name="question" defaultValue={settings.question} maxLength={120} className={`${input} w-full`} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-bold">選択肢（1行に1つ・8つまで。空にすると選択肢なし）</span>
        <textarea name="choices" defaultValue={settings.choices.join('\n')} rows={5} className={`${input} w-full py-2`} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-bold">ZoomのURL（LINE文面の {'{ZoomURL}'} に入ります）</span>
        <input name="zoom_url" type="url" defaultValue={settings.zoomUrl} placeholder="https://us02web.zoom.us/j/..." className={`${input} w-full`} />
      </label>
      <div className="space-y-4">
        <p className="text-sm text-black/70">
          LINEの文面。{'{名前}'} {'{日時}'} {'{ZoomURL}'} {'{予約ページURL}'} は自動で入れ替わります。空欄で保存すると初期の文面に戻ります。
        </p>
        {TEMPLATE_KEYS.map((key) => (
          <label key={key} className="block text-sm">
            <span className="mb-1 block font-bold">{TEMPLATE_LABELS[key]}</span>
            <textarea name={`tpl_${key}`} defaultValue={settings.templates[key]} rows={8} className={`${input} w-full py-2 leading-relaxed`} />
          </label>
        ))}
      </div>
      <button type="submit" className={primary}>設定を保存</button>
    </form>
  );
}
