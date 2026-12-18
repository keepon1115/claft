import { getServiceClient } from '@/lib/exhibition/supabaseServer';
import { resolveSettings, type CareerSettings, type CareerSettingsRow } from './settings';
import { addDays, availableSlots, firstBookableDay, jstInstant, type CareerWindow, type DaySlots, type Occupied } from './time';

/** 生徒に見せる期間（明日から何日先まで） */
const LOOKAHEAD_DAYS = 90;

export type BookingRow = {
  id: string;
  kind: 'booking' | 'block';
  status: 'active' | 'cancelled';
  starts_at: string;
  ends_at: string;
  blocked_until: string;
  student_name: string | null;
  note_choice: string | null;
  note_text: string | null;
  memo: string | null;
  calendar_event_id: string | null;
  created_at: string;
  cancelled_at: string | null;
};

export async function readSettings(): Promise<CareerSettings> {
  const { data, error } = await getServiceClient()
    .from('career_settings').select('question, choices, zoom_url, templates').eq('id', 1).maybeSingle();
  if (error) throw error;
  return resolveSettings(data as CareerSettingsRow | null);
}

/** 生徒が選べる開始時刻（day を渡すとその日だけ） */
export async function readAvailableSlots(onlyDay?: string): Promise<DaySlots[]> {
  const first = firstBookableDay();
  const from = onlyDay ?? first;
  const to = onlyDay ?? addDays(first, LOOKAHEAD_DAYS);
  const db = getServiceClient();

  const [windows, occupied] = await Promise.all([
    db.from('career_windows').select('id, day, start_time, end_time').gte('day', from).lte('day', to),
    db.from('career_bookings').select('starts_at, blocked_until').eq('status', 'active')
      .gt('blocked_until', jstInstant(from, '00:00').toISOString())
      .lt('starts_at', jstInstant(addDays(to, 1), '00:00').toISOString()),
  ]);
  if (windows.error) throw windows.error;
  if (occupied.error) throw occupied.error;
  return availableSlots(windows.data as CareerWindow[], occupied.data as Occupied[]);
}
