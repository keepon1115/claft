// スクール予定表（/news/schedule）の設定。
// - 授業日: data/school-schedule.json（Work schedule の tools/export_schedule_json.py で自動生成。手で直さない）
// - 休校日: Googleカレンダー「キープオン予定」の終日予定で、タイトルが「休校」で始まるもの
//           （JSON の休みと合わせて表示する）
// - イベント（★）: キープオン予定・CLAFT予定の「休校」以外の予定
// - イベントカレンダー画像: Googleドライブの画像。下の EVENT_IMAGE_DRIVE_ID にファイルIDを入れる。
//   差し替えはドライブで「版を管理 → 新しい版をアップロード」（ファイルIDが変わらないので、コード変更不要）

import schedule from '@/data/school-schedule.json';

export const EVENT_IMAGE_DRIVE_ID = '';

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
    name: '自考力キッズ',
    color: '#6fb98a',
    weekdays: [3, 6],
    courses: [
      { id: 'jw123', label: '水', name: '水曜 1・2・3週', time: '16:30〜18:00（うち60分間）', color: '#4fbfd6' },
      { id: 'js124', label: '土', name: '土曜 1・2・4週', time: '10:30〜11:30 ／ 15:30〜16:30', color: '#f5a623' },
      { id: 'js234', label: '土', name: '土曜 2・3・4週', time: '13:30〜14:30', color: '#ef7d6b' },
    ],
  },
  {
    id: 'digisoro',
    name: 'デジそろ',
    color: '#9077c9',
    weekdays: [3, 6],
    info: 'ログインから50分間／4回 5,000円（期限6週間）。水曜・土曜の授業日に受講できます。',
    courses: [
      { id: 'jw123', label: '水', name: '水曜 1・2・3週', time: '16:30〜18:00', color: '#4fbfd6' },
      { id: 'js124', label: '土', name: '土曜 1・2・4週', time: '10:30〜11:30 ／ 15:30〜16:30', color: '#f5a623' },
      { id: 'js234', label: '土', name: '土曜 2・3・4週', time: '13:30〜14:30', color: '#ef7d6b' },
    ],
  },
];

export const SCHEDULE = schedule as {
  months: string[]; // 'YYYY-MM'
  courses: Record<string, string[]>; // id → 'YYYY-MM-DD'[]
  closed: Record<string, string>; // 'YYYY-MM-DD' → 理由
  notes: Record<string, string[]>; // 'YYYY-MM' → お知らせ
};
