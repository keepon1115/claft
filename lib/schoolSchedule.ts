// スクール予定表（/news/schedule）の設定。
// - 授業日: data/school-schedule.json（Work schedule の tools/export_schedule_json.py で自動生成。手で直さない）
// - 休校日: Googleカレンダー「キープオン予定」の終日予定で、タイトルが「休校」で始まるもの
//           （JSON の休みと合わせて表示する）
// - イベント（青い下線）: キープオン予定（エジソン・CLAFTのみCLAFT予定も含む）の「休校」以外の予定
// - イベントカレンダー画像: public/assets/schedule/ に置き、下の EVENT_IMAGES に「年: パス」で足す。
//   その年を表示しているときだけ出る。

import schedule from '@/data/school-schedule.json';

export const EVENT_IMAGES: Record<number, string> = {
  2027: '/assets/schedule/event-calendar-2027.webp',
};

export type Course = { id: string; label: string; name: string; time: string; color: string };
export type SchoolClass = {
  id: string;
  name: string;
  color: string;
  weekdays: number[]; // 0=日 … 6=土
  info?: string;
  courses: Course[];
};

const SAT_E = '10:30〜12:00 ／ 13:30〜15:00 ／ 15:30〜17:00';

export const SCHOOL_CLASSES: SchoolClass[] = [
  {
    id: 'edison',
    name: 'エジソン・CLAFT',
    color: '#34c6be',
    weekdays: [1, 3, 5, 6],
    courses: [
      { id: 'mon13', label: '月', name: '月曜 1・3週', time: '18:30〜20:00', color: '#4fbfd6' },
      { id: 'wed13', label: '水', name: '水曜 1・3週', time: '17:30〜19:30（うち90分間）', color: '#6fb98a' },
      { id: 'fri24', label: '金', name: '金曜 2・4週', time: '18:30〜20:00', color: '#9077c9' },
      { id: 'sat13', label: '土', name: '土曜 1・3週', time: SAT_E, color: '#f5a623' },
      { id: 'sat24', label: '土', name: '土曜 2・4週', time: SAT_E, color: '#ef7d6b' },
    ],
  },
  {
    id: 'jikoryoku',
    name: '自考力・FirstSTEAM',
    color: '#ED7DA6',
    weekdays: [3, 6],
    courses: [
      { id: 'jw123', label: '水', name: '水曜 1・2・3週', time: '16:30〜18:00（うち60分間）', color: '#4fbfd6' },
      { id: 'js124', label: '土', name: '土曜 1・2・4週', time: '10:30〜11:30 ／ 15:30〜16:30', color: '#f5a623' },
      { id: 'js234', label: '土', name: '土曜 2・3・4週', time: '13:30〜14:30', color: '#ef7d6b' },
    ],
  },

];

// 掲載期間（2026年12月〜2027年12月）の祝日・振替休日
export const HOLIDAYS = new Set([
  '2027-01-01', '2027-01-11', '2027-02-11', '2027-02-23',
  '2027-03-21', '2027-03-22', '2027-04-29', '2027-05-03',
  '2027-05-04', '2027-05-05', '2027-07-19', '2027-08-11',
  '2027-09-20', '2027-09-23', '2027-10-11', '2027-11-03', '2027-11-23',
]);

export const SCHEDULE = schedule as {
  months: string[]; // 'YYYY-MM'
  courses: Record<string, string[]>; // id → 'YYYY-MM-DD'[]
  closed: Record<string, string>; // 'YYYY-MM-DD' → 理由
  notes: Record<string, string[]>; // 'YYYY-MM' → お知らせ
};
