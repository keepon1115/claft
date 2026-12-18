import { getServiceClient } from '@/lib/exhibition/supabaseServer';
import { createCareerEvent, isCareerCalendarConfigured } from '@/lib/googleCalendarWrite';
import { bookingPageUrl } from './settings';
import type { BookingRow } from './data';

/**
 * 予約を「CLAFT面談」カレンダーに30分の予定として登録し、予定IDを保存する。
 * 失敗しても予約そのものは残す（管理画面の「カレンダーに登録」から再実行できる）。
 */
export async function syncBookingToCalendar(booking: Pick<BookingRow, 'id' | 'starts_at' | 'ends_at' | 'student_name' | 'note_choice' | 'note_text'>): Promise<boolean> {
  if (!isCareerCalendarConfigured()) return false;
  try {
    const note = [booking.note_choice, booking.note_text].filter(Boolean).join('\n');
    const adminUrl = bookingPageUrl().replace(/\/career-mendan$/, '/admin/career-interview');
    const eventId = await createCareerEvent({
      bookingId: booking.id,
      summary: `CLAFT面談｜${booking.student_name}さん`,
      description: `事前のひとこと：\n${note || '（なし）'}\n\n予約の管理：${adminUrl}`,
      start: new Date(booking.starts_at),
      end: new Date(booking.ends_at),
    });
    const { error } = await getServiceClient()
      .from('career_bookings').update({ calendar_event_id: eventId }).eq('id', booking.id);
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('[career interview] カレンダー登録に失敗しました', error);
    return false;
  }
}
