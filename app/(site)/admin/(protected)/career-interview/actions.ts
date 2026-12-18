'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getAdminUser } from '@/lib/exhibition/adminAuth';
import { getServiceClient } from '@/lib/exhibition/supabaseServer';
import { syncBookingToCalendar } from '@/lib/careerInterview/calendarSync';
import { deleteCareerEvent, isCareerCalendarConfigured } from '@/lib/googleCalendarWrite';
import { TEMPLATE_KEYS, DEFAULT_TEMPLATES, DEFAULT_QUESTION } from '@/lib/careerInterview/settings';
import { addDays, jstInstant, toMinutes } from '@/lib/careerInterview/time';
import type { BookingRow } from '@/lib/careerInterview/data';

const PAGE = '/admin/career-interview';
const hhmm = z.string().regex(/^\d{2}:\d{2}$/);

function done(msg: string, anchor = ''): never {
  revalidatePath(PAGE);
  revalidatePath('/career-mendan');
  redirect(`${PAGE}?msg=${encodeURIComponent(msg)}${anchor}`);
}

async function requireAdmin() {
  if (!(await getAdminUser())) redirect('/admin/login');
}

/** 候補をまとめて追加（例: 毎週火・木 16:00〜18:00 を2週間分） */
export async function addWindows(formData: FormData) {
  await requireAdmin();
  const parsed = z.object({
    from: z.iso.date(),
    to: z.iso.date(),
    weekdays: z.array(z.coerce.number().int().min(0).max(6)).min(1),
    start: hhmm,
    end: hhmm,
  }).safeParse({
    from: formData.get('from'),
    to: formData.get('to'),
    weekdays: formData.getAll('weekdays'),
    start: formData.get('start'),
    end: formData.get('end'),
  });
  if (!parsed.success) done('期間・曜日・時間をすべて入れてください。', '#windows');
  const { from, to, weekdays, start, end } = parsed.data;
  if (toMinutes(end) - toMinutes(start) < 30) done('終わりの時間は、はじまりより30分以上あとにしてください。', '#windows');
  if (to < from || to > addDays(from, 120)) done('期間は120日以内で指定してください。', '#windows');

  const rows: { day: string; start_time: string; end_time: string }[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    if (weekdays.includes(new Date(`${d}T00:00:00Z`).getUTCDay())) rows.push({ day: d, start_time: start, end_time: end });
  }
  if (rows.length === 0) done('その期間に、選んだ曜日がありませんでした。', '#windows');

  const { error } = await getServiceClient().from('career_windows')
    .upsert(rows, { onConflict: 'day,start_time,end_time', ignoreDuplicates: true });
  if (error) {
    console.error('[career interview] 候補の追加に失敗', error);
    done('候補を追加できませんでした。', '#windows');
  }
  done(`候補を${rows.length}日分追加しました。`, '#windows');
}

export async function deleteWindow(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(formData.get('id'));
  const { error } = await getServiceClient().from('career_windows').delete().eq('id', id);
  if (error) done('候補を消せませんでした。', '#windows');
  done('候補を1つ消しました（すでに入っている予約はそのまま残ります）。', '#windows');
}

/** 手動の枠止め */
export async function addBlock(formData: FormData) {
  await requireAdmin();
  const parsed = z.object({ day: z.iso.date(), start: hhmm, end: hhmm, memo: z.string().trim().max(200) })
    .safeParse({ day: formData.get('day'), start: formData.get('start'), end: formData.get('end'), memo: formData.get('memo') ?? '' });
  if (!parsed.success) done('日にちと時間を入れてください。', '#blocks');
  const { day, start, end, memo } = parsed.data;
  if (toMinutes(end) <= toMinutes(start)) done('終わりの時間は、はじまりよりあとにしてください。', '#blocks');

  const endsAt = jstInstant(day, end).toISOString();
  const { error } = await getServiceClient().from('career_bookings').insert({
    kind: 'block',
    starts_at: jstInstant(day, start).toISOString(),
    ends_at: endsAt,
    blocked_until: endsAt,
    memo: memo || null,
  });
  if (error) {
    if (error.code === '23P01') done('その時間には、すでに予約か枠止めがあります。', '#blocks');
    console.error('[career interview] 枠止めに失敗', error);
    done('枠止めできませんでした。', '#blocks');
  }
  done('枠止めしました。', '#blocks');
}

export async function removeBlock(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(formData.get('id'));
  const { error } = await getServiceClient().from('career_bookings').delete().eq('id', id).eq('kind', 'block');
  if (error) done('枠止めを外せませんでした。', '#blocks');
  done('枠止めを外しました。', '#blocks');
}

/** 予約をキャンセル（カレンダーの予定も消す） */
export async function cancelBooking(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(formData.get('id'));
  const db = getServiceClient();
  const { data, error } = await db.from('career_bookings')
    .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
    .eq('id', id).eq('kind', 'booking').eq('status', 'active')
    .select('calendar_event_id').maybeSingle();
  if (error || !data) done('キャンセルできませんでした。ページを開き直してください。', '#bookings');

  if (data.calendar_event_id && isCareerCalendarConfigured()) {
    try {
      await deleteCareerEvent(data.calendar_event_id);
    } catch (e) {
      console.error('[career interview] カレンダー予定の削除に失敗', e);
      done('キャンセルしました。カレンダーの予定は消せなかったので、Googleカレンダーで消してください。', '#bookings');
    }
  }
  done('キャンセルしました。枠は、また選べるようになっています。', '#bookings');
}

/** カレンダー登録をやり直す */
export async function retryCalendar(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(formData.get('id'));
  const { data, error } = await getServiceClient().from('career_bookings')
    .select('id, starts_at, ends_at, student_name, note_choice, note_text, calendar_event_id')
    .eq('id', id).eq('status', 'active').maybeSingle();
  if (error || !data) done('予約が見つかりませんでした。', '#bookings');
  if (data.calendar_event_id) done('すでにカレンダーに登録されています。', '#bookings');
  const ok = await syncBookingToCalendar(data as BookingRow);
  done(ok ? 'カレンダーに登録しました。' : 'カレンダーに登録できませんでした。設定（環境変数・Apps Scriptのデプロイ）を確認してください。', '#bookings');
}

/** 事前の質問・選択肢・ZoomのURL・LINEテンプレ */
export async function saveSettings(formData: FormData) {
  await requireAdmin();
  const question = String(formData.get('question') ?? '').trim().slice(0, 120);
  const choices = String(formData.get('choices') ?? '')
    .split('\n').map((c) => c.trim()).filter(Boolean).slice(0, 8).map((c) => c.slice(0, 80));
  const zoomUrl = String(formData.get('zoom_url') ?? '').trim().slice(0, 500);
  if (zoomUrl && !/^https:\/\//.test(zoomUrl)) done('ZoomのURLは https:// から入れてください。', '#settings');

  const templates: Record<string, string> = {};
  for (const key of TEMPLATE_KEYS) {
    const body = String(formData.get(`tpl_${key}`) ?? '').replace(/\r\n/g, '\n').trim().slice(0, 2000);
    // 空欄や初期の文面のままなら保存しない（初期値の改善がそのまま反映されるように）
    if (body && body !== DEFAULT_TEMPLATES[key]) templates[key] = body;
  }

  const { error } = await getServiceClient().from('career_settings').update({
    question: question && question !== DEFAULT_QUESTION ? question : null,
    choices,
    zoom_url: zoomUrl || null,
    templates,
    updated_at: new Date().toISOString(),
  }).eq('id', 1);
  if (error) {
    console.error('[career interview] 設定の保存に失敗', error);
    done('設定を保存できませんでした。', '#settings');
  }
  done('設定を保存しました。', '#settings');
}
