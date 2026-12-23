import type { CSSProperties } from "react";
import Link from "next/link";
import { SectionTitle } from "@/components/craft/SectionTitle";
import { ArrowRightDoodle } from "@/components/craft/HandDrawn";
import { DoodleIcon } from "@/components/craft/DoodleIcon";
import { DEPARTMENTS } from "@/lib/robotVote/config";

/* ============================================================
   ロボット発表会 ランディングページ（在校生・保護者向け）
   - クラフトデザインシステム準拠（craft-* 部品＋ なんでも発表会と同じ nd-* レイヤー）
   - 年3回開催（4月・8月・12月）／2026年12月のテーマ「自分だけのロボットを作ろう！」（投票で5部門を表彰）
============================================================ */

// メインビジュアルは public/assets/futurecraft/robot-presentation-hero.jpg に配置してください（1600×900 / 16:9 推奨）
const HERO_IMG = "/assets/futurecraft/robot-presentation-hero.png";

// 部門カードの色（部門の内容は lib/robotVote/config.ts）
const departmentColors = ["var(--pink-rgb)", "var(--brand-rgb)", "224 158 22", "var(--violet-rgb)", "var(--green-rgb)"];

// この発表会で育つもの
const growths: { no: string; title: string; desc: string; accentRgb: string; rot: string }[] = [
  {
    no: "01",
    title: "完成させる力",
    desc: "今まで学んだ知識や技術を活かして完成を目指します。完成までのプロセスを通して、最後までやりきる大変さと達成感を経験します。",
    accentRgb: "var(--brand-rgb)",
    rot: "-0.6deg",
  },
  {
    no: "02",
    title: "アイデアと工夫から学ぶ",
    desc: "発表作品を見ることで、参加者のアイデアや工夫から学ぶ機会にしています。",
    accentRgb: "var(--green-rgb)",
    rot: "0.5deg",
  },
  {
    no: "03",
    title: "思いを伝える力",
    desc: "コメントを書くことで、作品を作った人に思いを伝える機会にしています。",
    accentRgb: "var(--pink-rgb)",
    rot: "-0.4deg",
  },
];

function WorksButton() {
  return (
    <Link href="/futurecraft/RobotPresentation2612" className="craft-sticker">
      12月の作品一覧・投票
      <ArrowRightDoodle width={24} />
    </Link>
  );
}

function AugustButton() {
  return (
    <Link href="/futurecraft/RobotPresentation2608" className="craft-sticker craft-sticker--ghost">
      8月の作品一覧を見る
      <ArrowRightDoodle width={24} />
    </Link>
  );
}

function PastButton() {
  return (
    <a
      href="https://www.keeponlearning.fun/robot"
      target="_blank"
      rel="noopener noreferrer"
      className="craft-sticker craft-sticker--ghost"
    >
      過去の発表会を見る
      <ArrowRightDoodle width={24} />
    </a>
  );
}

export default function RobotPresentationContent() {
  return (
    <main className="nd-page">
      {/* ========== Hero ========== */}
      <section className="nd-hero">
        <div className="container">
          <p className="nd-hero-eyebrow reveal">
            <span className="craft-label">スクール内イベント ・ 年3回開催</span>
          </p>

          <h1 className="nd-hero-title craft-misprint reveal">ロボット発表会</h1>

          <div
            className="nd-hero-photo craft-photo craft-tilt reveal"
            style={{ "--rot": "-1.2deg" } as CSSProperties}
          >
            <span className="craft-tape craft-tape--cream" aria-hidden="true" />
            <img
              src={HERO_IMG}
              alt="ロボット発表会のメインビジュアル"
              width={640}
              height={360}
            />
          </div>

          <p className="nd-hero-copy reveal">
            スクール内で年3回開催しており、<br />その都度変わるテーマに沿った<br />
            <strong>オリジナルロボット</strong>を作ります。
          </p>

          <div
            className="nd-hero-info craft-paper craft-tilt reveal"
            style={{ "--rot": "0.6deg" } as CSSProperties}
          >
            <div className="nd-info-row">
              <span className="nd-info-label">THEME</span>
              <p className="nd-info-value">自分だけのロボットを作ろう！（2026年12月）</p>
            </div>
            <div className="nd-info-row">
              <span className="nd-info-label">締切</span>
              <p className="nd-info-value">2026.12.28（月）</p>
            </div>
            <div className="nd-info-row">
              <span className="nd-info-label">投票</span>
              <p className="nd-info-value">2027.1.1（金）〜1.17（日）</p>
            </div>
            <div className="nd-info-row">
              <span className="nd-info-label">結果</span>
              <p className="nd-info-value">2027.1.22（金）予定</p>
            </div>
            <div className="nd-info-row">
              <span className="nd-info-label">CYCLE</span>
              <p className="nd-info-value">年3回開催（4月・8月・12月）</p>
            </div>
          </div>

          <div className="nd-cta reveal">
            <WorksButton />
            <AugustButton />
            <PastButton />
          </div>
        </div>
      </section>

      {/* ========== ロボット発表会とは ========== */}
      <section className="nd-section">
        <div className="container">
          <div className="nd-section-head">
            <SectionTitle eyebrow="ABOUT ・ ロボット発表会とは" variant={1} lineColor="var(--brand)">
              オリジナルをつくって、
              <br />
              自分の言葉でつたえる。
            </SectionTitle>
          </div>

          <div
            className="nd-what craft-paper craft-paper--warm craft-tilt reveal"
            style={{ "--rot": "0.5deg" } as CSSProperties}
          >
            <span className="craft-tape craft-tape--cream" aria-hidden="true" />
            <p className="nd-what-tag">
              <DoodleIcon name="wrench" size={22} />
              ROBOT HAPPYOUKAI
            </p>
            <p className="nd-what-body">
              ロボット発表会は、スクール内で年3回開催しており、その都度変わるテーマに沿ったオリジナルロボットを作ります。<br />
              今まで学んだ知識や技術を活かして完成を目指します。<br />完成までのプロセスを通して、最後までやりきる大変さと達成感を経験します。
            </p>
            <p className="nd-what-body">
              また、発表作品を見ることで、参加者のアイデアや工夫から学んだり、コメントを書くことで思いを伝える機会にしています。
            </p>
          </div>
        </div>
      </section>

      {/* ========== この発表会で育つもの ========== */}
      <section className="nd-section">
        <div className="container">
          <div className="nd-section-head">
            <SectionTitle eyebrow="GROWTH ・ 育まれるもの" variant={2} lineColor="var(--green)">
              作って、見せて、
              <br />
              受け取って、また作る。
            </SectionTitle>
          </div>

          <div className="nd-num-list">
            {growths.map((g, i) => (
              <div
                key={g.no}
                className="nd-num-item craft-paper craft-tilt reveal"
                style={
                  {
                    "--rot": g.rot,
                    "--accent-rgb": g.accentRgb,
                    transitionDelay: `${i * 80}ms`,
                  } as CSSProperties
                }
              >
                <span className="nd-num-no" aria-hidden="true">
                  {g.no}
                </span>
                <div>
                  <h3 className="nd-num-title">{g.title}</h3>
                  <p className="nd-num-body">{g.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== 12月のテーマ ========== */}
      <section className="nd-section">
        <div className="container">
          <div className="nd-section-head">
            <SectionTitle eyebrow="DECEMBER THEME ・ 12月のテーマ" variant={3} lineColor="var(--pink)">
              自分だけの
              <br />
              ロボットを作ろう！
            </SectionTitle>
          </div>

          <div
            className="nd-what craft-paper craft-tilt reveal"
            style={{ "--rot": "-0.5deg" } as CSSProperties}
          >
            <p className="nd-what-body">
              テーマは自由！「こんなロボットがあったらいいな」<br />自分のアイデアでカタチにして、みんなに紹介しよう。<br />もちろん先生に相談するのもOK！
            </p>
            <p className="nd-what-body">
              1〜2名でオリジナルロボットを作り、特長をアピールしてください！発表動画は2分以内です。発表の方法は、言葉、発表シート、スライドなどどんな形でもOK。
            </p>
            <p className="nd-what-body">
              今年の振り返りのロボットや、カリキュラムを参考にして、自分なりにアレンジしたロボットでもOKです！
            </p>
          </div>
        </div>
      </section>

      {/* ========== 5つの部門 ========== */}
      <section className="nd-section">
        <div className="container">
          <div className="nd-section-head">
            <SectionTitle eyebrow="AWARD ・ 5つの部門" variant={1} lineColor="var(--violet)">
              オリジナルロボット
              <br />
              アワード2026
            </SectionTitle>
            <p className="nd-section-lead">
              投票結果により全5部門の各1位と、部門をまたいで特別賞を3人分表彰します！
            </p>
          </div>

          <div className="nd-num-list">
            {DEPARTMENTS.map((d, i) => (
              <div
                key={d.id}
                className="nd-num-item craft-paper craft-tilt reveal"
                style={
                  {
                    "--rot": i % 2 === 0 ? "-0.5deg" : "0.5deg",
                    "--accent-rgb": departmentColors[i],
                    transitionDelay: `${i * 70}ms`,
                  } as CSSProperties
                }
              >
                <span className="nd-num-no" aria-hidden="true">
                  {`0${d.id}`}
                </span>
                <div>
                  <h3 className="nd-num-title">{d.name}</h3>
                  <p className="nd-num-body">
                    {d.catch}
                    <br />
                    審査ポイント：{d.point}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== FINAL CTA ========== */}
      <section className="nd-section nd-section--last">
        <div className="container">
          <div
            className="nd-final craft-paper craft-paper--warm craft-tilt reveal"
            style={{ "--rot": "-0.6deg" } as CSSProperties}
          >
            <span className="craft-tape craft-tape--cream" aria-hidden="true" />
            <h2 className="nd-final-title craft-misprint">自分だけのロボットを、作ってみよう！</h2>
            <p className="nd-final-body">
              申込と制作の締切は12/28（月）です。<br />参加者には、みんなからのコメントの入った参加賞状が贈られます。<br />
              これまで授業で学んだことを使って、自分だけのロボットを作ってみましょう！
            </p>
            <div className="nd-cta">
              <WorksButton />
              <AugustButton />
              <PastButton />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
