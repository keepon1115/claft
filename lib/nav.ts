export type NavItem = { 
  label: string; 
  href: string;
  variant?: 'cream' | 'pink' | 'default';
  external?: boolean;
  children?: { label: string; href: string; external?: boolean }[];
  alwaysOpen?: boolean;
};

export const navItems: NavItem[] = [
  {
    label: 'お知らせ・活動報告',
    href: '/news',
    alwaysOpen: true,
    children: [
      { label: '教育キャリアブログ', href: '/blog' },
      { label: 'KEEPON JOURNAL', href: '/monthly' },
    ],
  },
  {
    label: '「CLAFT」という希望',
    href: '/claft-hope',
    variant: 'cream',
  },
  { 
    label: 'メンバーのストーリー', 
    href: '/student-story',
    variant: 'cream'
  },
  { 
    label: 'PBL(課題解決型学習)', 
    href: '/pbl'
  },
  {
    label: 'Yononaka(対話ワーク)',
    href: '/yononaka',
    alwaysOpen: true,
    children: [
      { label: '授業レポ', href: '/yononaka/jugyo-repo' },
      { label: 'AIロボット社会', href: '/yononaka/ai-robot' },
      { label: 'AIロボット社会 ハイライト', href: 'https://claft.keeponlearning.fun/yononaka/ai-robot/serial-lp', external: true },
      { label: '教室オーナーの方へ', href: '/yononaka/kyoshitsu' }
    ]
  },
  { 
    label: 'ミライクラフト', 
    href: '/futurecraft',
    alwaysOpen: true,
    children: [
      { label: 'PLAY CLAFT', href: '/play-claft' },
      { label: 'STEAMキャンプ', href: '/asia-steam-camp' },
      { label: 'なんでも展示会', href: '/futurecraft/Exhibition' },
      { label: 'スクールフェスタ', href: '/festa' },
      { label: 'ゲーム展示会', href: '/futurecraft/Exhibition-game' },
      { label: 'なんでも発表会', href: '/futurecraft/Presentation' },
      { label: 'ロボット発表会', href: '/futurecraft/RobotPresentation' },
      { label: '無人島サバイバル', href: '/mujinto' }
    ]
  },
  { 
    label: 'ジブンクラフト', 
    href: '/jibun-craft'
  },
  {
    label: 'コース・料金',
    href: '/courses',
    alwaysOpen: true,
    children: [
      { label: 'キャリアコース', href: '/career' },
      { label: '英会話コース', href: '/english-steam' },
      // マイクラコース非表示中: { label: 'マイクラコース', href: '/minecraft' },
      { label: 'ロボットコース', href: '/robot' },
    ]
  },
  {
    label: '無料体験/問合せ',
    href: '/contact'
  },
  { 
    label: 'フリースクール', 
    href: '#',
    alwaysOpen: true,
    children: [
      { label: 'キープオンラボ', href: 'https://keeponlabo.com/', external: true },
      { label: 'エジソンアカデミー本校', href: 'https://www.keeponlearning.fun/', external: true }
    ]
  }
];
