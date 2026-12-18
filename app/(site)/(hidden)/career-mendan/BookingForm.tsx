'use client';

import { useState, useTransition } from 'react';
import { formatDay, fromMinutes, toMinutes, INTERVIEW_MIN, type DaySlots } from '@/lib/careerInterview/time';
import { bookCareerInterview, refreshCareerSlots } from './actions';

type Props = { initialSlots: DaySlots[]; question: string; choices: string[] };

const stepTitle = 'mb-3 flex items-baseline gap-2 text-[length:var(--text-lg)] font-bold';
const stepNo = 'font-mono text-[length:var(--text-sm)] text-[var(--brand-deep)]';

function endOf(time: string) {
  return fromMinutes(toMinutes(time) + INTERVIEW_MIN);
}

function shortDay(day: string) {
  // "1月12日（火）" → ["1/12", "火"]
  const m = formatDay(day).match(/^(\d+)月(\d+)日（(.)）$/);
  return m ? [`${m[1]}/${m[2]}`, m[3]] : [day, ''];
}

export function BookingForm({ initialSlots, question, choices }: Props) {
  const [slots, setSlots] = useState(initialSlots);
  const [day, setDay] = useState(initialSlots[0]?.day ?? '');
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [choice, setChoice] = useState('');
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const [done, setDone] = useState<{ when: string; name: string } | null>(null);
  const [pending, startTransition] = useTransition();

  if (done) {
    return (
      <section aria-live="polite" className="craft-paper px-6 pb-7 pt-9">
        <span className="craft-tape" aria-hidden="true" />
        <p className="mb-1 text-[length:var(--text-base)]">{done.name}さん</p>
        <p className="mb-5 text-[length:var(--text-xl)] font-bold leading-snug">{done.when}</p>
        <p className="mb-2 text-[length:var(--text-base)] leading-relaxed">で承りました。お話しできるのを楽しみにしています。</p>
        <p className="text-[length:var(--text-sm)] leading-relaxed text-ink-700">
          Zoomのリンクは、LINEでお送りします。変更やキャンセルも、LINEでお知らせください。
        </p>
      </section>
    );
  }

  if (slots.length === 0) {
    return (
      <p className="craft-paper p-5 text-[length:var(--text-base)] leading-relaxed">
        いま選べる日時がありません。ご希望があれば、LINEでご相談ください。
      </p>
    );
  }

  const times = slots.find((s) => s.day === day)?.times ?? [];
  const ready = Boolean(day && time && name.trim());

  function submit() {
    setMessage('');
    startTransition(async () => {
      const res = await bookCareerInterview({ day, time, name, choice: choice || undefined, text: text || undefined });
      if (res.ok) {
        setDone({ when: res.when, name: res.name });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setMessage(res.message);
      if (res.reason === 'taken') {
        const fresh = await refreshCareerSlots();
        setSlots(fresh);
        setTime('');
        if (!fresh.some((s) => s.day === day)) setDay(fresh[0]?.day ?? '');
      }
    });
  }

  return (
    <form
      className="space-y-9"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready && !pending) submit();
      }}
    >
      <fieldset>
        <legend className={stepTitle}><span className={stepNo}>01</span>日にち</legend>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2" role="radiogroup" aria-label="日にち">
          {slots.map((s) => {
            const [md, wd] = shortDay(s.day);
            const on = s.day === day;
            return (
              <button
                key={s.day}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={formatDay(s.day)}
                onClick={() => { setDay(s.day); setTime(''); }}
                className={`flex min-h-16 min-w-16 shrink-0 flex-col items-center justify-center rounded-2xl border-2 px-3 transition-colors ${
                  on ? 'border-brand bg-brand text-white' : 'border-black/10 bg-white text-ink-900 hover:border-brand'
                }`}
              >
                <span className="text-[length:var(--text-base)] font-bold leading-tight">{md}</span>
                <span className="text-[length:var(--text-sm)] leading-tight">{wd}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className={stepTitle}><span className={stepNo}>02</span>はじまる時間</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="はじまる時間">
          {times.map((t) => {
            const on = t === time;
            return (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setTime(t)}
                className={`min-h-14 rounded-xl border-2 px-2 transition-colors ${
                  on ? 'border-brand bg-brand text-white' : 'border-black/10 bg-white text-ink-900 hover:border-brand'
                }`}
              >
                <span className="block text-[length:var(--text-base)] font-bold leading-tight">{t}</span>
                <span className={`block text-xs leading-tight ${on ? 'text-white/85' : 'text-ink-500'}`}>〜{endOf(t)}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="cm-name" className={stepTitle}><span className={stepNo}>03</span>生徒さんのお名前</label>
        <input
          id="cm-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          autoComplete="name"
          placeholder="例）山田 はな"
          className="w-full rounded-xl border-2 border-black/10 bg-white p-4 text-base focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>

      <fieldset>
        <legend className={stepTitle}>
          <span className={stepNo}>04</span>
          <span>{question}<span className="ml-1 text-[length:var(--text-sm)] font-normal text-ink-500">（なくても大丈夫です）</span></span>
        </legend>
        {choices.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {choices.map((c) => {
              const on = c === choice;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setChoice(on ? '' : c)}
                  className={`min-h-11 rounded-full border-2 px-4 text-[length:var(--text-sm)] transition-colors ${
                    on ? 'border-brand bg-brand/10 font-bold text-[var(--brand-deep)]' : 'border-black/10 bg-white text-ink-700 hover:border-brand'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        )}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={400}
          rows={3}
          aria-label="ひとこと"
          placeholder="ひとことでも大丈夫です"
          className="w-full rounded-xl border-2 border-black/10 bg-white p-4 text-base focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </fieldset>

      <div className="craft-paper craft-paper--warm p-5">
        <p className="mb-1 text-[length:var(--text-sm)] text-ink-500">ご予約の内容</p>
        <p className="mb-4 text-[length:var(--text-lg)] font-bold leading-snug">
          {day && time ? `${formatDay(day)}${time}〜${endOf(time)}` : '日にちと時間をお選びください'}
        </p>
        {message && (
          <p role="alert" className="mb-4 rounded-lg bg-[rgb(var(--pink-rgb)/0.12)] p-3 text-[length:var(--text-sm)] leading-relaxed">
            {message}
          </p>
        )}
        <button
          type="submit"
          disabled={!ready || pending}
          className="craft-sticker w-full disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:transform-none"
        >
          {pending ? '保存しています…' : 'この日時で予約する'}
        </button>
        {!name.trim() && day && time && (
          <p className="mt-3 text-center text-[length:var(--text-sm)] text-ink-500">お名前を入れると予約できます</p>
        )}
      </div>
    </form>
  );
}
