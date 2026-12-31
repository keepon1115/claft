import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BreadcrumbJsonLd } from '@/components/JsonLd';
import { SectionTitle } from '@/components/craft/SectionTitle';
import { ArrowRightDoodle } from '@/components/craft/HandDrawn';
import { defaultOpenGraph } from '@/lib/seo';
import { KANJI_FORM_URL, kanjiEntries } from '@/lib/kanji2027';

const TITLE = 'みんなの2027年、漢字1字';
const DESCRIPTION =
  'あなたの2027年を、漢字1字であらわすと？ キープオンスクールのみんなから届いた漢字1字と、その理由を紹介します。1字届くたびに、花がひとつ咲きます。';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { ...defaultOpenGraph, title: TITLE, description: DESCRIPTION },
};

const COLORS = ['--cream-rgb', '--brand-rgb', '--pink-rgb', '--green-rgb', '--violet-rgb'];
const colorOf = (i: number) => ({ '--c': `var(${COLORS[i % COLORS.length]})` }) as CSSProperties;

/** 花房の形（1段ごとの花の数）。花が増えたら、まん中の段を足して長くする */
function buildRows(count: number): number[] {
  const middle = [5, 4];
  const rows = () => [3, 4, ...middle, 3, 2, 1];
  while (rows().reduce((a, b) => a + b, 0) < count) middle.push(5, 4);
  return rows();
}

/** 花房のまん中から順に咲かせる。戻り値は [段][位置] → 何番目の花か（つぼみは -1） */
function placeFlowers(rows: number[], count: number): number[][] {
  const center = (rows.length - 1) / 2 - 1;
  const slots = rows.flatMap((n, r) =>
    Array.from({ length: n }, (_, c) => ({ r, c, d: Math.hypot(r - center, c - (n - 1) / 2) })),
  );
  slots.sort((a, b) => a.d - b.d || a.r - b.r || a.c - b.c);
  const grid = rows.map((n) => Array<number>(n).fill(-1));
  slots.slice(0, count).forEach((s, i) => {
    grid[s.r][s.c] = i;
  });
  return grid;
}

function Petals() {
  return (
    <svg viewBox="0 0 100 100" className="kj-petals" aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse key={deg} cx="50" cy="24" rx="18.5" ry="22" transform={`rotate(${deg} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="29" className="kj-petals-core" />
    </svg>
  );
}

export default function Kanji2027Page() {
  const grid = placeFlowers(buildRows(kanjiEntries.length), kanjiEntries.length);

  return (
    <main className="kj-page">
      <BreadcrumbJsonLd trail={[['KEEPON JOURNAL', '/monthly'], [TITLE, '/monthly/kanji-2027']]} />

      <section className="kj-hero">
        <span className="craft-label kj-eyebrow">KEEPON JOURNAL 2027</span>
        <h1 className="kj-title craft-misprint--cream">
          みんなの2027年、
          <br />
          漢字1字
        </h1>
        <p className="kj-lead">
          あなたの2027年を、漢字1字であらわすと？
          <br />
          1字届くたびに、花がひとつ咲きます。
        </p>

        <div className="kj-cluster">
          <svg viewBox="0 0 200 60" className="kj-stem" aria-hidden="true">
            <path d="M8 14 C 50 4, 78 20, 100 14 C 130 6, 160 18, 192 9" />
            <path d="M100 14 C 97 30, 103 42, 100 60" />
            <path className="kj-leaf" d="M62 13 C 50 24, 40 34, 28 33 C 32 20, 44 12, 62 13 Z" />
            <path className="kj-leaf" d="M136 12 C 148 24, 160 33, 173 30 C 168 17, 154 9, 136 12 Z" />
          </svg>
          {grid.map((row, r) => (
            <div key={r} className="kj-row">
              {row.map((i, c) =>
                i < 0 ? (
                  <span key={c} className="kj-bud" aria-hidden="true">
                    <Petals />
                  </span>
                ) : (
                  <a
                    key={c}
                    href={`#ji-${i + 1}`}
                    className="kj-flower"
                    style={colorOf(i)}
                    aria-label={`「${kanjiEntries[i].kanji}」を選んだ理由を読む`}
                  >
                    <Petals />
                    <span className="kj-char">{kanjiEntries[i].kanji}</span>
                  </a>
                ),
              )}
            </div>
          ))}
        </div>
        <p className="kj-count">
          いま、<strong>{kanjiEntries.length}</strong>輪。花にふれると、理由が読めます。
        </p>
      </section>

      <section className="kj-section">
        <SectionTitle variant={2}>届いた1字と、その理由</SectionTitle>
        <ol className="kj-list">
          {kanjiEntries.map((e, i) => (
            <li key={i} id={`ji-${i + 1}`} className="craft-paper craft-paper--white kj-card" style={colorOf(i)}>
              <span className="kj-card-char">{e.kanji}</span>
              <div className="kj-card-body">
                <p>{e.reason}</p>
                {(e.staff || e.video) && (
                  <p className="kj-card-meta">
                    {e.staff && <span>スタッフ・{e.staff}</span>}
                    {e.video && (
                      <a href={e.video.href} target="_blank" rel="noopener noreferrer">
                        ▶ {e.video.label}
                      </a>
                    )}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="kj-section">
        <SectionTitle variant={3} lineColor="var(--pink)">
          どうして、花房なの？
        </SectionTitle>
        <div className="craft-paper craft-paper--warm kj-note">
          <p>
            はじまりは、将一郎が選んだ「英」の字。「はなぶさ」とも読み、小さな花が房のようにまとまって咲く花のことです。
          </p>
          <p>
            毎日の小さな「できた！」も、ひとりの1字も、集まれば大きな花房になる。このページは、みんなの1字で育てていきます。
          </p>
        </div>
      </section>

      <section className="kj-section kj-cta">
        <h2 className="kj-cta-title">あなたの1字は、何ですか？</h2>
        <p>
          正解はありません。好きな漢字を選んで、理由も教えてください。このページに、お名前はのせません（スタッフをのぞく）。
        </p>
        <a href={KANJI_FORM_URL} target="_blank" rel="noopener noreferrer" className="craft-sticker">
          漢字1字を送る
          <ArrowRightDoodle width={24} />
        </a>
        <Link href="/monthly/2027-01" className="kj-back">
          KEEPON JOURNAL 1月号を読む
        </Link>
      </section>
    </main>
  );
}
