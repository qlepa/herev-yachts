import { useEffect, useMemo, useRef, useState } from 'react';
import LeadForm, { type LeadFormStrings } from './LeadForm';
import type { LeadFormMoreStrings } from '../lib/lead-strings';
import { QUIZ_ORDER, QUIZ_QUESTIONS, quizRecommend, quizSummary, type QuizAnswers, type QuizYacht } from '../lib/quiz';
import type { QuizStrings } from '../lib/quiz-strings';
import { compareHref } from '../lib/compare';
import { trackEvent } from '../lib/consent';
import type { Locale } from '../lib/i18n';

/**
 * Boat finder (A7): five questions, one per screen, then three catalogue
 * models and the enquiry form carrying the answers to the advisor.
 * Interactive by nature (stepwise questions), so an island; catalogue data
 * arrives as build-time props, nothing is fetched.
 */
export interface QuizCandidate extends QuizYacht {
  fullName: string;
  href: string;
  imageSrc: string | null;
  /** e.g. "12.85 m · 2 cabins" */
  facts: string;
}

interface Props {
  lang: Locale;
  yachts: QuizCandidate[];
  strings: QuizStrings;
  leadStrings: LeadFormStrings;
  leadMore?: LeadFormMoreStrings;
  turnstileSiteKey?: string;
  fallbackContact: string;
}

const optionBtn =
  'w-full text-left px-5 py-4 rounded-soft border bg-white text-ink text-[16px] transition-colors cursor-pointer hover:border-teal focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal';

export default function QuizTool({ lang, yachts, strings: s, leadStrings, leadMore, turnstileSiteKey, fallbackContact }: Props) {
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [step, setStep] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const touched = useRef(false);

  const done = step >= QUIZ_ORDER.length;
  const full = answers as QuizAnswers;
  const results = useMemo(() => (done ? quizRecommend(yachts, full) : []), [done, yachts, full]);

  // Move focus to the new question / the results — announced by screen readers.
  useEffect(() => {
    if (touched.current) headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (done) trackEvent('quiz_complete', { result: results.map((r) => r.key).join(',') });
  }, [done, results]);

  const choose = <Q extends keyof QuizAnswers>(q: Q, value: QuizAnswers[Q]) => {
    touched.current = true;
    setAnswers((a) => ({ ...a, [q]: value }));
    setStep((n) => n + 1);
  };
  const back = () => {
    touched.current = true;
    setStep((n) => Math.max(0, n - 1));
  };
  const restart = () => {
    touched.current = true;
    setAnswers({});
    setStep(0);
  };

  if (!done) {
    const q = QUIZ_ORDER[step]!;
    const question = s.questions[q];
    return (
      <div className="max-w-[720px] mx-auto px-gutter">
        <p className="font-mono text-[11px] tracking-mono uppercase text-[var(--color-ink-55)] mb-3">
          {s.progress.replace('{n}', String(step + 1)).replace('{total}', String(QUIZ_ORDER.length))}
        </p>
        <div className="h-[3px] bg-[var(--color-line)] mb-8" aria-hidden="true">
          <div className="h-full bg-gilt transition-[width] duration-300" style={{ width: `${(step / QUIZ_ORDER.length) * 100}%` }} />
        </div>
        <h2 ref={headingRef} tabIndex={-1} className="font-display text-h2 text-ink mb-6 focus:outline-none" style={{ fontWeight: 400 }}>
          {question.title}
        </h2>
        <ul className="flex flex-col gap-3 m-0 p-0 list-none">
          {(QUIZ_QUESTIONS[q] as readonly string[]).map((value) => (
            <li key={value}>
              <button
                type="button"
                aria-pressed={answers[q] === value}
                onClick={() => choose(q, value as never)}
                className={`${optionBtn} ${answers[q] === value ? 'border-teal' : 'border-[var(--color-line-strong)]'}`}
              >
                {(question.options as Record<string, string>)[value]}
              </button>
            </li>
          ))}
        </ul>
        {step > 0 && (
          <button type="button" onClick={back} className="mt-6 font-mono text-[12px] tracking-mono uppercase text-teal hover:opacity-80 cursor-pointer bg-transparent border-0 p-0">
            {s.back}
          </button>
        )}
      </div>
    );
  }

  const names = results.map((r) => r.fullName).join(' · ');
  return (
    <div>
      <div className="max-w-[1200px] mx-auto px-gutter">
        <p className="font-mono font-bold text-label tracking-label uppercase text-brass mb-3">{s.resultEyebrow}</p>
        <h2 ref={headingRef} tabIndex={-1} className="font-display text-h2 text-ink mb-3 focus:outline-none" style={{ fontWeight: 400 }}>
          {s.resultHeading}
        </h2>
        <p className="text-[var(--color-ink-70)] text-body leading-relaxed max-w-[640px] mb-8">{s.resultBody}</p>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-5 m-0 p-0 list-none mb-8">
          {results.map((y) => (
            <li key={y.key} className="bg-white border border-[var(--color-line)] rounded-soft overflow-hidden flex flex-col">
              <div className="bg-paper" style={{ aspectRatio: '4 / 3' }}>
                {y.imageSrc && <img src={y.imageSrc} alt="" loading="lazy" className="w-full h-full object-cover" />}
              </div>
              <div className="p-5 flex flex-col gap-2 flex-1">
                <h3 className="font-display text-ink leading-tight m-0" style={{ fontSize: '1.25rem', fontWeight: 450 }}>{y.fullName}</h3>
                <p className="font-mono text-[11px] tracking-mono uppercase text-[var(--color-ink-55)] m-0">{y.facts}</p>
                <a href={y.href} className="mt-auto pt-3 font-mono font-semibold text-[13px] tracking-mono text-teal hover:opacity-80">{s.viewYacht}</a>
              </div>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 mb-section">
          <a href={compareHref(lang, results.map((r) => r.key))} className="font-mono font-semibold text-[13px] tracking-mono text-teal hover:opacity-80">
            {s.compareAll}
          </a>
          <button type="button" onClick={restart} className="font-mono text-[12px] tracking-mono uppercase text-[var(--color-ink-55)] hover:text-ink cursor-pointer bg-transparent border-0 p-0">
            {s.restart}
          </button>
        </div>
      </div>

      <section className="bg-ink text-white py-section" aria-label={s.leadHeading}>
        <div className="max-w-[720px] mx-auto px-gutter">
          <h2 className="font-display text-h2 text-white mb-3" style={{ fontWeight: 400 }}>{s.leadHeading}</h2>
          <p className="text-[var(--color-paper-72)] text-body leading-relaxed mb-8">{s.leadBody}</p>
          <LeadForm
            variant="yacht"
            context={{ lang, source: 'quiz', model: names, quiz: quizSummary(full) }}
            strings={{ ...leadStrings, cta: s.leadCta }}
            more={leadMore}
            turnstileSiteKey={turnstileSiteKey}
            fallbackContact={fallbackContact}
          />
        </div>
      </section>
    </div>
  );
}
