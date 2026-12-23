/** ロボット発表会 2026年12月の投票設定（画面・API・管理画面で共用。秘密は置かない） */
export const VOTE_SLUG = 'robot-2026-12';
/** 動作確認用（scripts/seed-robot-vote-test.mjs）。出す条件は active.ts */
export const TEST_SLUG = 'robot-2026-12-test';
export const WORKS_PATH = '/futurecraft/RobotPresentation2612';
export const VOTE_PATH = `${WORKS_PATH}/vote`;

export const VOTE_OPENS_AT = '2027-01-01T00:00:00+09:00';
export const VOTE_CLOSES_AT = '2027-01-18T00:00:00+09:00'; // 1/17 いっぱい
export const MAX_PER_DEPARTMENT = 2;
export const COMMENT_MAX = 500;
export const NAME_MAX = 40;

export type DepartmentId = 1 | 2 | 3 | 4 | 5;

/** 文章は申込フォームの部門紹介のまま */
export const DEPARTMENTS: {
  id: DepartmentId;
  mark: string;
  name: string;
  point: string;
  catch: string;
}[] = [
  { id: 1, mark: '①', name: 'ビジュアルデザイン部門', point: '色、見た目、シルエット、パーツの使い方', catch: '見た目のインパクトNo.1！だれもが二度見するかっこいい・かわいいロボット！' },
  { id: 2, mark: '②', name: 'テクニカルモーション部門', point: '複雑な動き、ギアやリンク機構、プログラミング', catch: '動きの工夫No.1！プログラミングと仕組みで神がかった動きを作ろう！' },
  { id: 3, mark: '③', name: 'クロスアイデア部門', point: '「ロボット×〇〇」の異色な組み合わせ、意外な課題解決', catch: '合体アイデアNo.1！料理、スポーツ…ロボットと意外なものをかけ合わせよう！' },
  { id: 4, mark: '④', name: 'マイワールド部門', point: '自分だけのこだわり、世界観、好きなもの、唯一無二のストーリー', catch: '個性の爆発No.1！『これが僕・私の好き！』を全力でぶつけるロボット！' },
  { id: 5, mark: '⑤', name: 'カスタムエボリューション部門', point: 'カリキュラムのロボットへの機能追加、劇的なビフォーアフター', catch: '大改造No.1！授業で作ったロボットを君の手で別次元の作品へ進化させよう！' },
];

export const VOTER_ROLES = [
  { id: 'student', label: '生徒' },
  { id: 'parent', label: '保護者' },
  { id: 'staff', label: 'スタッフ' },
] as const;
export type VoterRole = (typeof VOTER_ROLES)[number]['id'];

/** works.course に保存した「①ビジュアルデザイン部門」から部門を引く */
export function departmentOf(course: string | null): DepartmentId | null {
  return DEPARTMENTS.find((d) => course?.startsWith(d.mark))?.id ?? null;
}

export type VotePhase = 'before' | 'open' | 'closed';

export function votePhase(now = currentTime()): VotePhase {
  if (now < Date.parse(VOTE_OPENS_AT)) return 'before';
  return now < Date.parse(VOTE_CLOSES_AT) ? 'open' : 'closed';
}

/** 開発中だけ ROBOT_VOTE_NOW=2027-01-05T10:00:00+09:00 のように日時を仮定できる（本番では無視） */
function currentTime(): number {
  const fake = process.env.NODE_ENV !== 'production' ? process.env.ROBOT_VOTE_NOW : undefined;
  return fake ? Date.parse(fake) : Date.now();
}

/** 画面に渡す作品情報。作者名は渡さない（ページに出さない決まり） */
export interface VoteWork {
  id: string;
  title: string;
  youtubeUrl: string | null;
  thumbnailUrl: string | null;
  entry: DepartmentId | null;
}
