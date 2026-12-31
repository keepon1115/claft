/**
 * みんなの2027年、漢字1字（/monthly/kanji-2027）のデータ。
 * フォーム（Yo.135）に届いた漢字を、届いた順に下へ足していく。
 * 足し方のルールは docs/KANJI_2027_RULES.md を参照。
 */
export interface KanjiEntry {
  /** 漢字1字 */
  kanji: string;
  /** 選んだ理由。名前や学校名など、個人がわかることは書かない */
  reason: string;
  /** スタッフだけ名前を出す。スクール生・保護者は書かない */
  staff?: string;
  /** 動画で話しているときだけ */
  video?: { label: string; href: string };
}

export const KANJI_FORM_URL = 'https://forms.gle/QFfKR9JYgPFd9vAb8';

export const kanjiEntries: KanjiEntry[] = [
  {
    kanji: '英',
    reason:
      '英語をペラペラに話せるようになりたい！「英」は「はなぶさ」とも読みます。毎日コツコツ、小さな「できた！」を積み重ねていく1年にしたいです。',
    staff: '将一郎',
    video: { label: '動画で見る', href: 'https://www.youtube.com/watch?v=XbbIkZmtysY&t=658s' },
  },
  {
    kanji: '拡',
    reason:
      'ロボットプログラミングだけでなく、いろいろな方面の学びを拡げて、みんなが楽しく学べるスクールにしていきたいです。自然に広がるのを待つのではなく、「とりあえずやってみよう」と飛び込んで、自分の手で拡げていく1年にします。',
    staff: '悟',
    video: { label: '動画で見る', href: 'https://www.youtube.com/watch?v=GtIkymp3kLs&t=2248s' },
  },
];
