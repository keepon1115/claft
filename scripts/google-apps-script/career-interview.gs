// キャリア面談の予約を「CLAFT面談」カレンダーに書き込む Google Apps Script。
// script.google.com に貼り付けて使う。手順: docs/CAREER_INTERVIEW_SETUP.md
// このファイルに合言葉は書かない（setup を実行すると自動で作られ、スクリプト内に保存される）。

const CALENDAR_NAME = 'CLAFT面談';

/** 最初に1回だけ実行する。カレンダーを確かめ、合言葉を作ってログに出す */
function setup() {
  const calendar = getCalendar_();
  const props = PropertiesService.getScriptProperties();
  let secret = props.getProperty('SECRET');
  if (!secret) {
    secret = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    props.setProperty('SECRET', secret);
  }
  console.log('カレンダー「' + calendar.getName() + '」が見つかりました。次の1行を環境変数に入れてください。');
  console.log('CAREER_CALENDAR_SECRET=' + secret);
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
    if (!secret || req.secret !== secret) return reply_({ ok: false, error: 'unauthorized' });
    if (req.action === 'create') return reply_({ ok: true, id: createEvent_(req) });
    if (req.action === 'delete') {
      deleteEvent_(req.id);
      return reply_({ ok: true });
    }
    return reply_({ ok: false, error: 'unknown action' });
  } catch (error) {
    return reply_({ ok: false, error: String(error) });
  }
}

function getCalendar_() {
  const found = CalendarApp.getOwnedCalendarsByName(CALENDAR_NAME);
  if (found.length !== 1) {
    throw new Error('「' + CALENDAR_NAME + '」という名前のカレンダーが' + found.length + '個あります。1個だけにしてください。');
  }
  return found[0];
}

function createEvent_(req) {
  const calendar = getCalendar_();
  const start = new Date(req.start);
  const end = new Date(req.end);
  // 同じ予約がもう一度送られてきても、予定を二重に作らない
  const existing = calendar.getEvents(start, end).find((ev) => ev.getTag('bookingId') === req.bookingId);
  if (existing) return existing.getId();
  const event = calendar.createEvent(req.summary, start, end, { description: req.description });
  event.setTag('bookingId', req.bookingId);
  return event.getId();
}

function deleteEvent_(id) {
  const event = getCalendar_().getEventById(id);
  if (!event) return; // 手で消してある場合
  try {
    event.deleteEvent();
  } catch (error) {
    if (!/already been deleted|does not exist|削除されています|存在しません/.test(String(error))) throw error;
  }
}

function reply_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
