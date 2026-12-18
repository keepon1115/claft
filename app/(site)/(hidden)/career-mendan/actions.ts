'use server';

import { z } from 'zod';
import { getServiceClient } from '@/lib/exhibition/supabaseServer';
import { readAvailableSlots, readSettings, type BookingRow } from '@/lib/careerInterview/data';
import { syncBookingToCalendar } from '@/lib/careerInterview/calendarSync';
import { BUFFER_MIN, INTERVIEW_MIN, formatSlot, jstInstant } from '@/lib/careerInterview/time';

const input = z.object({
  day: z.iso.date(),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  name: z.string().trim().min(1).max(40),
  choice: z.string().trim().max(80).optional(),
  text: z.string().trim().max(400).optional(),
});

export type BookResult =
  | { ok: true; when: string; name: string }
  | { ok: false; reason: 'taken' | 'invalid' | 'error'; message: string };

export async function bookCareerInterview(raw: unknown): Promise<BookResult> {
  const parsed = input.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, reason: 'invalid', message: 'お名前と日時をもう一度ご確認ください。' };
  }
  const { day, time, name, choice, text } = parsed.data;

  try {
    // 候補にあり、前日までで、まだ空いている時刻かをサーバー側でも確かめる
    const [slots, settings] = await Promise.all([readAvailableSlots(day), readSettings()]);
    if (!slots.some((s) => s.day === day && s.times.includes(time))) {
      return { ok: false, reason: 'taken', message: 'その時間は、ほかの方が先に選ばれました。別の時間をお選びください。' };
    }
    const safeChoice = choice && settings.choices.includes(choice) ? choice : null;

    const start = jstInstant(day, time);
    const end = new Date(start.getTime() + INTERVIEW_MIN * 60_000);
    const until = new Date(end.getTime() + BUFFER_MIN * 60_000);

    const { data, error } = await getServiceClient().from('career_bookings').insert({
      kind: 'booking',
      starts_at: start.toISOString(),
      ends_at: end.toISOString(),
      blocked_until: until.toISOString(),
      student_name: name,
      note_choice: safeChoice,
      note_text: text || null,
    }).select('id, starts_at, ends_at, student_name, note_choice, note_text').single();

    if (error) {
      // 23P01 = 同時に押されて重なった（DBの重なり禁止で弾かれた）
      if (error.code === '23P01') {
        return { ok: false, reason: 'taken', message: 'その時間は、ほかの方が先に選ばれました。別の時間をお選びください。' };
      }
      throw error;
    }

    await syncBookingToCalendar(data as BookingRow);
    return { ok: true, when: formatSlot(start), name };
  } catch (error) {
    console.error('[career interview] 予約の保存に失敗しました', error);
    return { ok: false, reason: 'error', message: 'うまく保存できませんでした。時間をおいてもう一度お試しいただくか、LINEでご連絡ください。' };
  }
}

/** 選べる時刻を取り直す（先に埋まったとき用） */
export async function refreshCareerSlots() {
  return readAvailableSlots();
}
