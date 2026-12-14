import type { CSSProperties } from "react";
import Link from "next/link";
import { SectionTitle } from "@/components/craft/SectionTitle";
import { ArrowRightDoodle } from "@/components/craft/HandDrawn";
import { FESTA_HERO_IMG } from "../FestaContent";
import PanelSection from "./PanelSection";
import SheetSection from "./SheetSection";

/* ============================================================
   スクールフェスタ 2026秋（11/29）詳細ページ
   - /festa（常設）の「詳細はこちら」の行き先。会場パネルのQRもここ（当日、来場者に共有する）
   - 構成：概要 → 当日のようす（Coming Soon） → 3つのイベント → なんでも展示会
           → パネル展示（PanelSection） → PR動画と展示シート（SheetSection） → 締め（あなたの「やりたいこと」は？）
   - 前半（概要〜展示会）はフェスタの秋カラー（.nd-page--autumn）、
     後半（パネル・PR動画・締め）は会場の印刷物と同じ CLAFT の色。--brand は上書きせずそのまま使う
   - 2026/12/8 フェスタ後の更新済み：「当日のようす」を note の当日レポートの要約に差し替え、
     ヒーローの申し込みリンクを消した（エンディングムービーは曲の都合でネットに載せない）
   - 文言の元：参加申込フォームと「企画のくわしい内容」PDF（2026/11/16時点）、パネル12枚、展示シート
   - PC の中央480pxカラムでもスマホと同じ見た目になるよう、ビューポート分岐（sm:/lg:）は使わない
============================================================ */

// 当日レポート（note・CLAFTスタッフのサトルさん）
const NOTE_REPORT_URL = "https://note.com/yononaka_career/n/n6214c10448a7";
const EXHIBITION_2611_HREF = "/futurecraft/Exhibition2611";
// 締めの「ひとこと」フォーム（回答の一部を12月上旬のレポートで紹介する）
const WANT_FORM_URL = "https://forms.gle/JFTRjxSceBZGFfsx9";
const DOC_URL = "https://canva.link/rql9j4bxr943nia";
const LINE_URL = "https://lin.ee/tQYk8yo";

const toc: { href: string; label: string }[] = [
  { href: "#report", label: "当日のようす" },
  { href: "#events", label: "3つのイベント" },
  { href: "#exhibition", label: "なんでも展示会" },
  { href: "#panels", label: "パネル展示" },
  { href: "#movie", label: "PR動画" },
];

type EventInfo = {
  id: string;
  tagline: string;
  name: string;
  lead: string;
  stepsTitle: string;
  steps: { title: string; desc: string }[];
  point: string;
  facts: { label: string; value: string[] }[];
  /** 当日のようす（note の当日レポートより） */
  report: string;
  accentRgb: string;
  rot: string;
};

const events: EventInfo[] = [
  {
    id: "superball",
    tagline: "日本中が舞台！",
    name: "スーパーボールパーティー",
    lead: "日本地図がそのまま、すごろくの盤に。北海道から沖縄まで旅をしながらスーパーボールを集めて、その土地ならではの「おたから」をねらうチーム対戦ゲームです。",
    stepsTitle: "あそびかた",
    steps: [
      { title: "おたからマスを目指して進もう", desc: "サイコロをふって、日本地図のマスを進みます。止まったマスによって、スーパーボールが増えたり、減ったり。" },
      { title: "おたからマスで、ミニゲーム！", desc: "集めたスーパーボールを使ってミニゲームに挑戦。ロボットやブロックを使ったミニゲームが4種類ほど待っています。" },
      { title: "クリアしたら、おたからGET！", desc: "クリアすると、その都道府県の特産品が「おたから」として手に入ります（ゲームの中のおたからです）。" },
    ],
    point: "はねる？ ころがる？ どこに止まる？ 最後まで何が起きるかわからないドキドキが見どころ。遊びながら、日本中の特産品にもくわしくなれます。",
    facts: [
      { label: "時間", value: ["① 10:15〜11:10", "② 11:15〜12:10", "③ 13:20〜14:15", "（1回 約55分）"] },
      { label: "対象", value: ["全年齢（小さな子から大人まで）"] },
      { label: "定員", value: ["1回 4チームまで（1チーム6人まで）"] },
    ],
    report: "企画したスクール生が、Scratchで日本地図のマップや車の動き、マスごとの効果、BGMまで完全オリジナルで制作。テストや部活で忙しい中でもこだわり抜き、当日は司会進行もほぼひとりで。「楽しかった！もう一回やりたい！」「ボクも作ってみたい」と大好評でした。",
    accentRgb: "var(--pink-rgb)",
    rot: "-0.5deg",
  },
  {
    id: "mission",
    tagline: "〜日本のなぞをときあかせ〜",
    name: "ミッション〇〇",
    lead: "きみたちは、たんていチーム。ぬすまれた先生の工作品を取り返すため、5つのチームで力を合わせて、日本にかくされたナゾと暗号にいどみます。",
    stepsTitle: "ゲームの流れ",
    steps: [
      { title: "大事件！ 先生の工作品がぬすまれた", desc: "現場には、工作品を取り返すための暗号がのこされていました。でも、このままでは読めません。" },
      { title: "チームでナゾをとき、キーワードを集めよう", desc: "チームごとに、日本についてのナゾが出されます。工作をしながらナゾをすべてとくと、キーワードがもらえます。" },
      { title: "5つのキーワードで、さいごの暗号をとけ！", desc: "5チームのキーワードを持ちよって、さいごの暗号にチャレンジ。工作品を取り返せるかな？" },
    ],
    point: "スクイーズやテープ風船など、チームで5つの作品をつくりながら、クイズやなぞときにもチャレンジ。つくった作品は持って帰れます。ナゾのテーマは、当日までひみつ！",
    facts: [
      { label: "時間", value: ["14:30〜15:45（約75分）"] },
      { label: "対象", value: ["どなたでも（目安：小学1年生から）"] },
      { label: "定員", value: ["5チーム（1チーム5人まで）"] },
    ],
    report: "テーマは日本の「鉄道」「大学」「アニメ」「ペットボトル」「遊具」。5チームがおりがみやねんど、スクイーズづくりとクイズ（「改札」のジェスチャーも！）に挑み、ヒントを持ちよって見事に犯人を見つけました。ストーリーから謎ときまでを考えたのは、スクール生の女の子です。",
    accentRgb: "var(--brand-rgb)",
    rot: "0.5deg",
  },
  {
    id: "minigame",
    tagline: "2チームに分かれて、3つのゲームで勝負！",
    name: "グループ対抗ミニゲーム",
    lead: "入口で2チームに分かれて、3つの対決ゲームでポイントをかせぎます。合計ポイントが多いチームの勝ち。勝ったチームには景品もあります。",
    stepsTitle: "3つのゲーム",
    steps: [
      { title: "大量ババ抜き", desc: "ババがたくさん入った、特別なトランプでババ抜き。ルールはいつもと同じでも、いつもと違う作戦が生まれるかも？" },
      { title: "紐引きUNO", desc: "いつものUNOに、オリジナルの効果カードを追加。ドローで引かされても、「紐付きカード」で一発逆転があるかも？" },
      { title: "関西弁禁止ゲーム", desc: "相手のNGワード（「なんでやねん」「知らんがな」など）を、先に言わせたら勝ち。トークテーマは給食や席替えなど学校のことなので、初対面でも安心です。" },
    ],
    point: "カードゲームもおしゃべりも、チームのポイントになります。小さな子から大人まで、いっしょに楽しめます。",
    facts: [
      { label: "時間", value: ["10:15〜14:20", "（12:15〜13:30はランチタイム）"] },
      { label: "対象", value: ["全年齢（小さな子から大人まで）"] },
    ],
    report: "ババが5枚入った「大量ババ抜き」と、紐つきのオリジナル効果カードで一発逆転をねらう「紐引きUNO」で大盛り上がり。年長さんから保護者の方まで世代をこえて楽しみ、最後はまさかの親子対決に。企画は小学3年生と5年生で、トランプとUNOのデザインも自分たちでつくりました。",
    accentRgb: "var(--green-rgb)",
    rot: "-0.4deg",
  },
];


// 当日のハイライト（イベント以外。イベントごとのようすは events[].report）
const reportHighlights: { title: string; desc: string }[] = [
  {
    title: "スクール生の3つの企画が、大盛況",
    desc: "スーパーボールパーティー、グループ対抗ミニゲーム、ミッション〇〇。どれもスクール生のアイデアが、スクール生の手でカタチになりました。",
  },
  {
    title: "好きだから、「一番くじ」をつくっちゃいました",
    desc: "一番くじが好きなCLAFT生が、景品や金額設定まで考えたオリジナルくじを出店。ペリペリはがす気持ちよさにもこだわり、看板の「ちいかわ」人気投票も手描き。用意した約50枚は見事に完売！",
  },
  {
    title: "好きを持ちよる「なんでも展示会」",
    desc: "オンラインで展示していた作品を、会場でもリアル展示。スクール生の数だけ「好き」があって、それをみんなで面白がれる空間になりました。",
  },
  {
    title: "さいごは、堂々たる発表",
    desc: "スタッフやCLAFT生による、フルートの生演奏や自作スライドのプレゼン。さいごまで、みんなの「好きなこと」があふれる一日でした。",
  },
];

export default function Festa2611Content() {
  return (
    <main className="nd-page">
      <div className="nd-page--autumn">
        {/* ========== Hero ========== */}
        <section className="nd-hero">
          <div className="container">
            <p className="nd-hero-eyebrow reveal">
              <span className="craft-label">26秋 ・ スクールフェスタ</span>
            </p>

            <h1 className="nd-hero-title craft-misprint reveal">スクールフェスタ</h1>

            <div
              className="nd-hero-photo craft-photo craft-tilt reveal"
              style={{ "--rot": "-1.2deg" } as CSSProperties}
            >
              <span className="craft-tape craft-tape--cream" aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={FESTA_HERO_IMG} alt="秋のスクールフェスタ 2026年11月29日（日）" width={640} height={360} />
            </div>

            <p className="nd-hero-copy reveal">
              スクール生が企画した<strong>3つのイベント</strong>で、
              <br />
              1日わいわい遊びました。
              <br />
              当日のようすと、作品やパネルの展示を
              <br />
              このページで見られます。
            </p>

            <div
              className="nd-hero-info craft-paper craft-tilt reveal"
              style={{ "--rot": "0.6deg" } as CSSProperties}
            >
              <div className="nd-info-row">
                <span className="nd-info-label">開催</span>
                <p className="nd-info-value">2026.11.29（日）</p>
              </div>
              <div className="nd-info-row">
                <span className="nd-info-label">会場</span>
                <p className="nd-info-value">
                  エジソンアカデミー本校
                  <br />
                  <small>アーテック5階</small>
                </p>
              </div>
              <div className="nd-info-row">
                <span className="nd-info-label">対象</span>
                <p className="nd-info-value">
                  スクール生・ご家族・お友達
                  <br />
                  <small>※未就学のお子さまは保護者同伴で</small>
                </p>
              </div>
              <div className="nd-info-row">
                <span className="nd-info-label">参加費</span>
                <p className="nd-info-value">無料</p>
              </div>
            </div>

            <p className="nd-note reveal">
              たくさんのご参加、ありがとうございました！
            </p>

            <nav className="fs-toc reveal" aria-label="このページの目次">
              {toc.map((t) => (
                <a key={t.href} href={t.href} className="nd-chip">
                  {t.label}
                </a>
              ))}
            </nav>
          </div>
        </section>

        {/* ========== 当日のようす（note の当日レポートの要約） ========== */}
        <section className="nd-section nd-course-anchor" id="report">
          <div className="container">
            <div className="nd-section-head">
              <SectionTitle eyebrow="REPORT ・ 当日のようす" variant={1} lineColor="var(--brand)">
                遊びを「楽しむ側」から、
                <br />
                「創って届ける側」へ。
              </SectionTitle>
            </div>

            <div
              className="nd-what craft-paper craft-tilt reveal"
              style={{ "--rot": "-0.5deg" } as CSSProperties}
            >
              <span className="craft-tape craft-tape--cream" aria-hidden="true" />
              <p className="nd-what-tag">THEME</p>
              <h2 className="nd-what-title">好きなことを探究する、その先に…</h2>
              <p className="nd-what-body">
                企画や準備から、当日の司会進行・ルール説明・ブースの運営まで、スクール生が中心になって挑戦した一日。スクール生、お友達、保護者の方、スタッフをあわせて総勢80名で、わいわいにぎやかに過ごしました。
              </p>
            </div>

            <div
              className="fs-event craft-paper craft-tilt reveal"
              style={{ "--rot": "0.4deg", "--accent-rgb": "var(--brand-rgb)", marginTop: 22 } as CSSProperties}
            >
              <span className="craft-tape craft-tape--cream" aria-hidden="true" />
              <p className="fs-event-sub" style={{ marginTop: 0 }}>当日のハイライト</p>
              <ol className="fs-steps">
                {reportHighlights.map((h, i) => (
                  <li key={h.title} className="fs-step">
                    <span className="fs-step-no" aria-hidden="true">{i + 1}</span>
                    <div>
                      <p className="fs-step-title">{h.title}</p>
                      <p className="fs-step-desc">{h.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="nd-cta reveal" style={{ marginTop: 22 }}>
              <a href={NOTE_REPORT_URL} target="_blank" rel="noopener noreferrer" className="craft-sticker">
                写真つきのレポートを読む（note）
                <ArrowRightDoodle width={24} />
              </a>
            </div>
          </div>
        </section>

        {/* ========== 3つのイベント ========== */}
        <section className="nd-section nd-course-anchor" id="events">
          <div className="container">
            <div className="nd-section-head">
              <SectionTitle eyebrow="EVENTS ・ 3つのイベント" variant={1} lineColor="var(--brand)">
                スクール生がつくった、
                <br />
                3つのイベント。
              </SectionTitle>
              <p className="nd-section-lead reveal">企画から当日の司会進行まで、スクール生が担当しました。</p>
            </div>

            <div className="fs-events">
              {events.map((ev) => (
                <article
                  key={ev.id}
                  id={ev.id}
                  className="fs-event craft-paper craft-tilt reveal"
                  style={{ "--rot": ev.rot, "--accent-rgb": ev.accentRgb } as CSSProperties}
                >
                  <span className="craft-tape craft-tape--cream" aria-hidden="true" />
                  <p className="fs-event-tagline">{ev.tagline}</p>
                  <h3 className="fs-event-name">{ev.name}</h3>
                  <p className="fs-event-lead">{ev.lead}</p>

                  <p className="fs-event-sub">{ev.stepsTitle}</p>
                  <ol className="fs-steps">
                    {ev.steps.map((s, i) => (
                      <li key={s.title} className="fs-step">
                        <span className="fs-step-no" aria-hidden="true">{i + 1}</span>
                        <div>
                          <p className="fs-step-title">{s.title}</p>
                          <p className="fs-step-desc">{s.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ol>

                  <p className="fs-event-sub">ここがおもしろい！</p>
                  <p className="fs-event-point">{ev.point}</p>

                  <p className="fs-event-sub">当日は…</p>
                  <p className="fs-event-point">{ev.report}</p>

                  <dl className="fs-facts">
                    {ev.facts.map((f) => (
                      <div key={f.label} className="fs-fact">
                        <dt>{f.label}</dt>
                        <dd>
                          {f.value.map((v) => (
                            <span key={v}>{v}</span>
                          ))}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </div>

            <p className="nd-note reveal" style={{ marginTop: 26 }}>
              どのイベントも、参加無料で開催しました。
            </p>
          </div>
        </section>

        {/* ========== なんでも展示会 ========== */}
        <section className="nd-section nd-course-anchor" id="exhibition">
          <div className="container">
            <div className="nd-section-head">
              <SectionTitle eyebrow="EXHIBITION ・ なんでも展示会" variant={2} lineColor="var(--green)">
                スクール生の「好き」が、
                <br />
                ずらりと並びます。
              </SectionTitle>
            </div>

            <div
              className="nd-what craft-paper craft-paper--warm craft-tilt reveal"
              style={{ "--rot": "0.5deg" } as CSSProperties}
            >
              <span className="craft-tape craft-tape--cream" aria-hidden="true" />
              <p className="nd-what-body">
                11月の1か月間オンラインで展示した作品を、当日は会場でもリアル展示。イラスト、マイクラの建築、ピアノの演奏動画、そしてサバゲー好きのCLAFT生が持ってきた愛用のエアガンまで。自分の知らない「好き」の世界に、みんなで大興奮でした。
              </p>
            </div>

            <div className="nd-cta reveal" style={{ marginTop: 22 }}>
              <Link href={EXHIBITION_2611_HREF} className="craft-sticker">
                11月の作品一覧を見る
                <ArrowRightDoodle width={24} />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* ========== パネル展示 ========== */}
      <PanelSection />

      {/* ========== PR動画と展示シート ========== */}
      <SheetSection />

      {/* ========== 締め：あなたの「やりたいこと」は？ ========== */}
      <section className="nd-section nd-section--last nd-course-anchor" id="want">
        <div className="container">
          <div
            className="nd-final fs-final craft-paper craft-paper--warm craft-tilt reveal"
            style={{ "--rot": "-0.6deg" } as CSSProperties}
          >
            <span className="craft-tape craft-tape--cream" aria-hidden="true" />
            <h2 className="nd-final-title craft-misprint">
              あなたの
              <br />
              「<span className="fs-sh-brand">やりたいこと</span>」は、
              <br />
              なんですか？
            </h2>
            <p className="nd-final-body">
              展示を見て、思いうかんだことがあれば、ひとことで聞かせてください。お子さんでも、大人の方でも。
            </p>
            <div className="nd-cta">
              <a href={WANT_FORM_URL} target="_blank" rel="noopener noreferrer" className="craft-sticker">
                ひとこと書いてみる
                <ArrowRightDoodle width={24} />
              </a>
              <p className="nd-cta-note">
                いただいた声の一部は、12月上旬のレポートで紹介します。
                <br />
                お名前は出しません。
              </p>
            </div>

            <hr className="fs-final-split" />

            <p className="fs-final-more">CLAFTのこと、もっと知りたい方へ</p>
            <div className="nd-cta" style={{ marginTop: 14 }}>
              <Link href="/" className="craft-sticker craft-sticker--ghost">
                ホームページ
                <ArrowRightDoodle width={24} />
              </Link>
              <a href={DOC_URL} target="_blank" rel="noopener noreferrer" className="craft-sticker craft-sticker--ghost">
                くわしい資料
                <ArrowRightDoodle width={24} />
              </a>
              <a href={LINE_URL} target="_blank" rel="noopener noreferrer" className="craft-sticker craft-sticker--line">
                LINEで問い合わせ
                <ArrowRightDoodle width={24} />
              </a>
            </div>
          </div>

          <p className="nd-note reveal" style={{ marginTop: 28 }}>
            <Link href="/festa" className="fs-textlink">
              スクールフェスタとは
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
