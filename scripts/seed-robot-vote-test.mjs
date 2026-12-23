/**
 * ロボット発表会 投票ページの動作確認用：センサーズ5人×5部門＝25作品のテスト作品
 *
 *   node scripts/seed-robot-vote-test.mjs            ← 作る／文章を更新する（票は消えない）
 *   node scripts/seed-robot-vote-test.mjs --remove   ← テスト作品と、テストの票・コメントをまとめて消す
 *
 * 本番（robot-2026-12）とは別の入れ物 robot-2026-12-test だけを触る。
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';

const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split('\n')
    .map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].trim()]),
);
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } },
);
const SLUG = 'robot-2026-12-test';
const must = ({ data, error }) => { if (error) throw error; return data; };

const CAST = { pochio: 'ぽちお', kasso: 'かっそー', photton: 'フォットん', pikkari: 'ピッカリー', oton: 'おとん' };
const WORKS = {
  '①ビジュアルデザイン部門': {
    pochio: ['全身まっ赤にするつもりだったロボ', '手と足をぬったところで、絵の具がなくなりました。'],
    kasso: ['どこから見てもXYZロボ', 'おなかの文字は、服のがらではありません。名札でもありません。'],
    photton: ['ぼうしが本体ロボ', 'ぼうしをぬぐと、だれも気づいてくれません。'],
    pikkari: ['まぶしくて直視できないロボ', '本人もまぶしいので、ずっと目をつぶっています。'],
    oton: ['アフロではなくマイクですロボ', '毎朝30分かけてセットしています。マイクなのに。'],
  },
  '②テクニカルモーション部門': {
    pochio: ['押すなよ、ぜったい押すなよロボ', '頭のボタンを押すと、おこります。押さなくても、ちょっとおこります。'],
    kasso: ['止まると落ちつかないロボ', '写真をとるあいだの3秒が、人生でいちばん長かったそうです。'],
    photton: ['白い線の上しか歩けないロボ', '横断歩道だけは、だれよりも得意です。'],
    pikkari: ['暗くなると本気を出すロボ', '夕方5時まではウォーミングアップです。'],
    oton: ['手をたたくと来るロボ', '来るかどうかは、その日の気分で決まります。'],
  },
  '③クロスアイデア部門': {
    pochio: ['ロボット×ピンポンダッシュ', '押すところまでは完ぺきです。足が短くて、にげられません。'],
    kasso: ['ロボット×ラジオ体操', '第1が終わるころには、となりの町にいます。'],
    photton: ['ロボット×名探偵', '「犯人は白か黒のどちらかです」と言いきりました。'],
    pikkari: ['ロボット×冷蔵庫の明かり', 'ドアを閉めたあとも光っているのか。それはピッカリーしか知りません。'],
    oton: ['ロボット×カラオケ', 'マイクなのに、マイクをはなしません。'],
  },
  '④マイワールド部門': {
    pochio: ['ボタンだけの国', '国民全員が、押されるのを待っています。'],
    kasso: ['坂道しかない遊園地', '帰り道も坂道です。'],
    photton: ['黒い線でできたふるさと', '迷子になる人がひとりもいません。線の外には出られませんが。'],
    pikkari: ['一年じゅう夏休みの島', '日記は「晴れ」と書くだけなので、すぐ終わります。'],
    oton: ['シーンとした音楽会', 'だれも指示をくれないので、まだ始まっていません。'],
  },
  '⑤カスタムエボリューション部門': {
    pochio: ['ぽちお2号（ボタンが2つになった）', '2つめのボタンの使い道は、これから考えます。'],
    kasso: ['かっそーターボ', '速くなりすぎて、テストの日の写真に写りませんでした。これは前の日の写真です。'],
    photton: ['フォットんDX（ぼうしを新調）', 'ビフォーとアフターのちがいは、ぼうしだけです。'],
    pikkari: ['ピッカリー満タン号', '進化の内容は、充電です。'],
    oton: ['おとん、音量+1', 'お母さんに言われて、すぐ元にもどしました。'],
  },
};

const found = must(await db.from('exhibitions').select('id').eq('slug', SLUG).maybeSingle());

if (process.argv.includes('--remove')) {
  if (found) must(await db.from('exhibitions').delete().eq('id', found.id).eq('slug', SLUG).select('id'));
  console.log(found ? 'テスト用の発表会を消しました（本番はそのままです）' : 'テスト用の発表会はありません');
  process.exit(0);
}

let id = found?.id;
if (!id) {
  id = must(await db.from('exhibitions').insert({ slug: SLUG, title: '【テスト】ロボット発表会 2026年12月', theme: '動作確認用', status: 'open' }).select('id').single()).id;
}
const types = must(await db.from('reaction_types').select('id').eq('exhibition_id', id));
if (types.length === 0) {
  const real = must(await db.from('exhibitions').select('id').eq('slug', 'robot-2026-12').single());
  const src = must(await db.from('reaction_types').select('emoji, label, sort_order').eq('exhibition_id', real.id));
  must(await db.from('reaction_types').insert(src.map((r) => ({ ...r, exhibition_id: id }))));
}
const current = new Map(must(await db.from('works').select('id, genre').eq('exhibition_id', id)).map((w) => [w.genre, w.id]));
let n = 0;
let added = 0;
for (const [course, cast] of Object.entries(WORKS)) {
  for (const [key, [title, line]] of Object.entries(cast)) {
    const genre = `T${String(++n).padStart(2, '0')}`;
    const row = {
      exhibition_id: id, genre, course, title, author_nickname: CAST[key],
      thumbnail_url: `/assets/futurecraft/robot-2612/test-${key}.webp`,
      author_intro: `これはテストです。${line}`,
    };
    if (current.has(genre)) must(await db.from('works').update(row).eq('id', current.get(genre)));
    else { must(await db.from('works').insert(row)); added++; }
  }
}
console.log(`テスト作品 ${n}件（追加${added}件・更新${n - added}件）`);
