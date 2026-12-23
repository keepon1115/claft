/**
 * ロボット発表会（投票あり）：「発表会26冬_掲載用」タブの取り込み
 *
 *   npm run import:robot-vote-works -- ./works.csv --dry-run   ← DBは書き換えず、変更点だけ表示
 *   npm run import:robot-vote-works -- ./works.csv             ← 実際に反映
 *   （展示会slugは2つ目の引数。省略時 robot-2026-12）
 *
 * 読む列（1行目が見出し・順番は自由）:
 *   番号, 参加者名, エントリー部門, 作品名, 動画URL, 動画チェック済み, 掲載OK
 *
 * - 「掲載OK」にチェックがある行だけ反映する。
 * - 同じ作品かどうかは「番号」で見分ける。名前や作品名を直しても、票とコメントは外れない。
 * - DBの作品は消さない（票もいっしょに消えるため）。載せたあとで掲載OKを外した行は警告を出す。
 * - 入力チェックでNGが1つでもあれば、何も書き込まずに終わる。
 * - 保存先: 番号=works.genre / 部門=works.course / 参加者名=works.author_nickname（ページには出ない）
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';

try {
  const env = readFileSync(new URL('../.env.local', import.meta.url), 'utf8');
  for (const line of env.split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
} catch {
  /* .env.local が無ければ環境変数をそのまま使う */
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const [csvPath, slug = 'robot-2026-12'] = args.filter((a) => !a.startsWith('--'));

function stop(message, list = []) {
  console.error(`NG: ${message}`);
  list.forEach((l) => console.error('  ' + l));
  process.exit(1);
}
if (!url || !key) stop('NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY が未設定です');
if (!csvPath) stop('使い方: npm run import:robot-vote-works -- ./works.csv [展示会slug] [--dry-run]');

function parseCsv(text) {
  const rows = [[]];
  let field = '';
  let quoted = false;
  const src = text.replace(/^\ufeff/, '').replace(/\r\n/g, '\n');
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (src[i + 1] === '"') { field += '"'; i++; }
      else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { rows.at(-1).push(field); field = ''; }
    else if (ch === '\n') { rows.at(-1).push(field); field = ''; rows.push([]); }
    else field += ch;
  }
  rows.at(-1).push(field);
  return rows;
}

const DEPARTMENTS = ['①ビジュアルデザイン部門', '②テクニカルモーション部門', '③クロスアイデア部門', '④マイワールド部門', '⑤カスタムエボリューション部門'];
const COLUMNS = ['番号', '参加者名', 'エントリー部門', '作品名', '動画URL', '動画チェック済み', '掲載OK'];
const isYouTube = (u) => /^https:\/\/(youtu\.be\/[\w-]{6,}|(www\.|m\.)?youtube\.com\/(watch\?(.*&)?v=|shorts\/|embed\/|live\/)[\w-]{6,})/.test(u);

// ---- 1. 入力チェック ----
const [header, ...body] = parseCsv(readFileSync(csvPath, 'utf8'));
const index = Object.fromEntries(COLUMNS.map((c) => [c, header.findIndex((h) => h.trim() === c)]));
const lacking = COLUMNS.filter((c) => index[c] < 0);
if (lacking.length > 0) stop(`見出しが見つかりません: ${lacking.join('、')}`);

const ready = [];
const waiting = [];
const errors = [];
const seen = new Map();
body.forEach((cells, i) => {
  const r = Object.fromEntries(COLUMNS.map((c) => [c, (cells[index[c]] ?? '').trim()]));
  if (!COLUMNS.slice(0, 5).some((c) => r[c])) return; // チェックボックスだけの空行
  const line = `${i + 2}行目 ${r['参加者名'] || '（名前なし）'}`;
  if (!/^\d+$/.test(r['番号'])) return errors.push(`${line}: 番号を数字で入れてください`);
  if (seen.has(r['番号'])) return errors.push(`${line}: 番号${r['番号']}が ${seen.get(r['番号'])} と重なっています`);
  seen.set(r['番号'], line);
  if (r['掲載OK'].toUpperCase() !== 'TRUE') return waiting.push({ no: r['番号'], line });

  const problems = [];
  if (!r['参加者名']) problems.push('参加者名が空');
  if (!DEPARTMENTS.includes(r['エントリー部門'])) problems.push('エントリー部門が未選択');
  if (!r['作品名']) problems.push('作品名が空');
  if (!isYouTube(r['動画URL'])) problems.push(r['動画URL'] ? `動画URLを確認できない（${r['動画URL']}）` : '動画URLが空');
  if (r['動画チェック済み'].toUpperCase() !== 'TRUE') problems.push('動画チェック済みにチェックがない');
  if (problems.length > 0) return errors.push(`${line}: 掲載OKですが、${problems.join('・')}`);

  ready.push({
    genre: r['番号'],
    author_nickname: r['参加者名'],
    course: r['エントリー部門'],
    title: r['作品名'],
    youtube_url: r['動画URL'],
  });
});
if (errors.length > 0) stop('入力チェックで問題が見つかりました。何も書き込んでいません。', errors);

// ---- 2. いまのDBと比べる ----
const db = createClient(url, key, { auth: { persistSession: false } });
const { data: exhibition, error: exError } = await db.from('exhibitions').select('id, title, status').eq('slug', slug).maybeSingle();
if (exError || !exhibition) stop(`展示会 slug="${slug}" が見つかりません`, exError ? [exError.message] : []);
const { data: current, error: worksError } = await db.from('works').select('*').eq('exhibition_id', exhibition.id);
if (worksError) stop('作品の読み込みに失敗しました', [worksError.message]);
const byNo = new Map(current.map((w) => [w.genre, w]));

const LABELS = { title: '作品名', author_nickname: '参加者名', course: '部門', youtube_url: '動画' };
const added = [];
const updated = [];
let same = 0;
for (const w of ready) {
  const old = byNo.get(w.genre);
  if (!old) { added.push(w); continue; }
  const changes = Object.keys(LABELS).filter((k) => (old[k] ?? null) !== w[k]);
  if (changes.length === 0) same++;
  else updated.push({ id: old.id, w, text: changes.map((k) => `${LABELS[k]}: ${old[k] ?? '（なし）'} → ${w[k] ?? '（なし）'}`) });
}
const listed = new Set(ready.map((w) => w.genre));
const orphans = current.filter((w) => !listed.has(w.genre));

// ---- 3. 反映 ----
if (!dryRun) {
  if (added.length > 0) {
    const { error } = await db.from('works').insert(added.map((w) => ({ ...w, exhibition_id: exhibition.id })));
    if (error) stop('追加に失敗しました', [error.message]);
  }
  for (const u of updated) {
    const { error } = await db.from('works').update(u.w).eq('id', u.id);
    if (error) stop(`「${u.w.title}」の更新に失敗しました（それより前の分は反映済み）`, [error.message]);
  }
}

console.log(`${exhibition.title}（${slug}・${exhibition.status}）${dryRun ? ' ※お試し実行（DBは変更していません）' : ''}`);
console.log(`追加${added.length}件 / 更新${updated.length}件 / 変化なし${same}件 / 掲載OK待ち${waiting.length}件`);
const section = (title, list) => { if (list.length > 0) console.log(`\n--- ${title} ---\n` + list.map((l) => '  ・' + l).join('\n')); };
section('追加', added.map((w) => `${w.genre} 「${w.title}」（${w.author_nickname}）${w.course} ${w.youtube_url}`));
section('更新', updated.map((u) => `${u.w.genre} 「${u.w.title}」\n      ${u.text.join('\n      ')}`));
section('掲載OK待ち', waiting.map((w) => w.line));
section('警告：ページに載っていますが、シートで掲載OKになっていません（消していません）', orphans.map((w) => `${w.genre} 「${w.title}」（${w.author_nickname}）`));
