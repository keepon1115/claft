'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { HOLIDAYS, SCHOOL_CLASSES, EVENT_IMAGES } from '@/lib/schoolSchedule';
import s from './SchoolSchedule.module.css';

type Props = {
  months: string[]; // 'YYYY-MM'
  courseDates: Record<string, string[]>;
  closed: Record<string, string>;
  events: Record<'keepon' | 'claft', Record<string, string[]>>;
  notes: Record<string, string[]>;
};

const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['日', '月', '火', '水', '木', '金', '土'];
const TAPES = [s.tapeYellow, s.tapeTeal, s.tapePink];
const pad = (n: number) => String(n).padStart(2, '0');

function todayJST() {
  const d = new Date(Date.now() + 9 * 3600 * 1000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
}

export default function SchoolScheduleClient({ months, courseDates, closed, events, notes }: Props) {
  const years = useMemo(() => Array.from(new Set(months.map((m) => Number(m.slice(0, 4))))).sort((a, b) => b - a), [months]); // 新しい年が先頭
  const [today, setToday] = useState<{ y: number; m: number; d: number } | null>(null);
  const [year, setYear] = useState(years[0]);
  const [clsId, setClsId] = useState(SCHOOL_CLASSES[0].id);
  const [pick, setPick] = useState<string | null>(null);

  // 今日は端末側で決める（ISRのHTMLに古い「今日」を焼き込まないため）。
  // 最初に出す年は、今日の日付に関係なくいちばん新しい年
  useEffect(() => {
    setToday(todayJST());
  }, []);

  useEffect(() => {
    if (!today) return;
    const el = document.getElementById('schedule-now');
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
  }, [today]);

  const includeClaft = clsId === 'edison';
  const cls = SCHOOL_CLASSES.find((c) => c.id === clsId)!;

  // 日付 → その日にあるコース
  const byDate = useMemo(() => {
    const map: Record<string, typeof cls.courses> = {};
    for (const c of cls.courses) for (const d of courseDates[c.id] ?? []) (map[d] ??= []).push(c);
    return map;
  }, [cls, courseDates]);

  const shown = months.filter((m) => Number(m.slice(0, 4)) === year);

  return (
    <div className={s.page} style={{ ['--tc' as string]: cls.color }}>
      <div className={s.wrap}>
        <nav className={s.back}>
          <Link href="/news">← お知らせ・活動報告</Link>
        </nav>

        <header className={s.header}>
          <div className={s.school}>エジソンアカデミー本校 ／ CLAFT</div>
          <h1 className={s.h1}>
            <span className={s.mk}>{year}年 スクール予定表</span>
          </h1>
          {years.length > 1 && (
            <div className={s.years}>
              {years.map((y) => (
                <button key={y} className={y === year ? s.on : ''} onClick={() => { setYear(y); setPick(null); }}>
                  {y}年
                </button>
              ))}
            </div>
          )}
        </header>

        {EVENT_IMAGES[year] && (
          <figure className={s.event}>
            <span className={`${s.tape} ${s.tapeYellow}`} />
            <a href={EVENT_IMAGES[year]} target="_blank" rel="noopener noreferrer" aria-label={`${year}年のイベントカレンダーを大きく見る`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={EVENT_IMAGES[year]} width={1280} height={720} alt={`${year}年のイベントカレンダー。毎月のYononakaとSTEAMイベントのほか、スクールフェスタは3・7・11月、なんでも展示会は2・10月、ロボット発表会は4・8・12月`} />
            </a>
          </figure>
        )}

        <div className={s.tabs} role="tablist" aria-label="クラス">
          {SCHOOL_CLASSES.map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={c.id === clsId}
              className={c.id === clsId ? s.on : ''}
              style={{ ['--tc' as string]: c.color }}
              onClick={() => { setClsId(c.id); setPick(null); }}
            >
              {c.name}
            </button>
          ))}
        </div>

        {cls.info && <div className={s.info}>{cls.info}</div>}
        <p className={s.hint}>▼ お子さまのコースを押すと、その日だけが光ります</p>
        <div className={`${s.chips} ${pick ? s.picking : ''}`}>
          {cls.courses.map((k) => (
            <button
              key={k.id}
              className={`${s.chip} ${pick === k.id ? s.on : ''}`}
              style={{ ['--c' as string]: k.color }}
              aria-pressed={pick === k.id}
              onClick={() => setPick(pick === k.id ? null : k.id)}
            >
              <span className={s.dot}>{k.label}</span>
              <span>
                <span className={s.nm}>{k.name}</span>
                <span className={s.tm}>{k.time}</span>
              </span>
            </button>
          ))}
        </div>
        {pick && (
          <button className={s.clear} onClick={() => setPick(null)}>
            すべてのコースを表示
          </button>
        )}

        {clsId === 'edison' && (
          <aside className={`${s.notice} ${s.noticeTeal}`}>
            <p>CLAFTは、スクールが空いている曜日であればいつ来てもらっても構いません。自分自身で課題を設定し、学びを進めていってください。</p>
          </aside>
        )}
        {clsId === 'jikoryoku' && (
          <aside className={s.notice}>
            <p>自考力キッズとFirstSTEAMは、授業日程が共通です。受講されているクラスによって授業内容が異なります。</p>
            <dl>
              <dt>自考力キッズ</dt>
              <dd>パズル・ロボット・プログラミング</dd>
              <dt>FirstSTEAM</dt>
              <dd>デジタルアート・ブロック造形・ロボットプログラミング・サイエンス工作</dd>
            </dl>
            <p>※他のクラスでの振替受講も可能です。事前にLINEでご連絡ください。</p>
          </aside>
        )}
        <div className={s.months}>
          {shown.map((ym, idx) => {
            const [y, m] = ym.split('-').map(Number);
            const eventHref = `/news?month=${ym}${includeClaft ? '&source=claft' : ''}#events-${ym}`;
            const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
            const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
            const isNow = !!today && today.y === y && today.m === m;
            const isPast = !!today && (y < today.y || (y === today.y && m < today.m));
            const list: { d: number; kind: 'off' | 'ev' | 'note'; text: string }[] = [];
            const cells = [];
            for (let i = 0; i < first; i++) cells.push(<div key={`b${i}`} />);
            for (let d = 1; d <= days; d++) {
              const key = `${ym}-${pad(d)}`;
              const w = (first + d - 1) % 7;
              const hits = byDate[key] ?? [];
              const off = closed[key] !== undefined && cls.weekdays.includes(w) && hits.length === 0;
              const ev = includeClaft
                ? [...new Set([...(events.keepon[key] ?? []), ...(events.claft[key] ?? [])])]
                : events.keepon[key];
              const cn = [s.d, w === 0 ? s.su : w === 6 ? s.sa : ''];
              let style: React.CSSProperties = {};
              if (off) {
                cn.push(s.off);
                list.push({ d, kind: 'off', text: `お休み${closed[key] && closed[key] !== '休み' ? `（${closed[key]}）` : ''}` });
              } else if (hits.length) {
                cn.push(s.cls);
                const cols = hits.map((h) => h.color);
                const bg = cols.length === 1
                  ? cols[0]
                  : `conic-gradient(${cols.map((c, i) => `${c} ${(i * 100) / cols.length}% ${((i + 1) * 100) / cols.length}%`).join(',')})`;
                style = { ['--bg' as string]: bg };
                if (pick && !hits.some((h) => h.id === pick)) cn.push(s.dim);
              }
              if (ev?.length) {
                ev.forEach((t) => list.push({ d, kind: 'ev', text: t }));
              }
              if (HOLIDAYS.has(key)) cn.push(s.holiday);
              if (isNow && today!.d === d) cn.push(s.today);
              cells.push(ev?.length ? (
                <Link key={d} className={`${cn.join(' ')} ${s.eventDay}`} style={style}
                  href={eventHref} prefetch={false} aria-label={`${m}月${d}日、${ev.join('、')}。${m}月のイベントをチェック`}>
                  <span>{d}</span>
                </Link>
              ) : (
                <div key={d} className={cn.join(' ')} style={style}>
                  <span>{d}</span>
                </div>
              ));
            }
            const monthNotes = notes[ym] ?? [];
            return (
              <section key={ym} id={isNow ? 'schedule-now' : undefined} className={`${s.month} ${isNow ? s.now : ''} ${isPast ? s.past : ''}`}>
                <span className={`${s.tape} ${TAPES[idx % 3]}`} />
                <div className={s.mh}>
                  <span className={s.m}>{m}月</span>
                  <span className={s.en}>{EN[m - 1]}</span>
                  {isNow && <span className={s.badge}>今月</span>}
                </div>
                <div className={s.grid}>
                  {DOW.map((w, i) => (
                    <div key={w} className={`${s.dow} ${i === 0 ? s.su : i === 6 ? s.sa : ''}`}>{w}</div>
                  ))}
                  {cells}
                </div>
                {(list.length > 0 || monthNotes.length > 0) && (
                  <div className={s.notes}>
                    {list.map((n, i) => (
                      <div key={i} className={n.kind === 'ev' ? s.nEv : s.nOff}>
                        <span className={s.k}>{n.d}日</span>
                        <span>{n.text}</span>
                      </div>
                    ))}
                    {monthNotes.map((t, i) => (
                      <p key={`n${i}`} className={s.nNote}>{t}</p>
                    ))}
                  </div>
                )}
                {list.some(n => n.kind === 'ev') && (
                  <Link className={s.check} prefetch={false} href={eventHref}>
                    {m}月のイベントをチェック <span aria-hidden="true">→</span>
                  </Link>
                )}
              </section>
            );
          })}
        </div>

        <div className={s.guide}>
          <span className={`${s.tape} ${s.tapeTeal}`} />
          <h2>ご案内</h2>
          <ul>
            <li>お休みのときは、振替受講ができます（事前にLINEでご連絡ください）。</li>
            <li>色のついた日が授業日です。コースを押すと、そのコースの日だけが光ります。</li>
            <li>「休」の日はお休みです。青い下線のある日はイベントがあります。日付をタップすると、その月のイベント情報を確認できます。</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
