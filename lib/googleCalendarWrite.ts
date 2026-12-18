// Googleカレンダーへの書き込み（キャリア面談用）。
// 鍵ファイルは使わず、オーナーのGoogleアカウントで動く Apps Script に予定の作成・削除を頼む。
//   スクリプト本体: scripts/google-apps-script/career-interview.gs
// 必要な環境変数（サーバー専用）:
//   CAREER_CALENDAR_WEBHOOK_URL … Apps Script のウェブアプリURL（https://script.google.com/macros/s/.../exec）
//   CAREER_CALENDAR_SECRET      … スクリプトの setup を実行するとログに出る合言葉

function config() {
  const url = process.env.CAREER_CALENDAR_WEBHOOK_URL?.trim();
  const secret = process.env.CAREER_CALENDAR_SECRET?.trim();
  return url && secret ? { url, secret } : null;
}

export function isCareerCalendarConfigured(): boolean {
  return config() !== null;
}

async function callScript(payload: Record<string, string>): Promise<{ ok: boolean; id?: string; error?: string }> {
  const c = config();
  if (!c) throw new Error('カレンダー連携の環境変数が未設定です');
  const res = await fetch(c.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, secret: c.secret }),
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });
  const text = await res.text();
  let json: { ok: boolean; id?: string; error?: string };
  try {
    json = JSON.parse(text);
  } catch {
    // 公開範囲の設定違いなどでは、JSONではなくGoogleのHTMLページが返る
    throw new Error(`Apps Script から想定外の応答がありました (${res.status})。デプロイの公開範囲とURLを確認してください`);
  }
  if (!json.ok) throw new Error(`カレンダーの操作に失敗しました: ${json.error}`);
  return json;
}

/** 予定を作って、その予定IDを返す（同じ bookingId なら二重には作られない） */
export async function createCareerEvent(input: { bookingId: string; summary: string; description: string; start: Date; end: Date }): Promise<string> {
  const { id } = await callScript({
    action: 'create',
    bookingId: input.bookingId,
    summary: input.summary,
    description: input.description,
    start: input.start.toISOString(),
    end: input.end.toISOString(),
  });
  if (!id) throw new Error('カレンダーの予定IDを受け取れませんでした');
  return id;
}

/** 予定を消す（すでに無い場合も成功扱い） */
export async function deleteCareerEvent(eventId: string): Promise<void> {
  await callScript({ action: 'delete', id: eventId });
}
