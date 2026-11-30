'use client';

import { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuizQuestion {
    question: string;
    options: string[];
    /** Index of the correct option, starting at 0. */
    answer: number;
    explanation?: string;
}

interface QuizProps {
    questions?: QuizQuestion[];
    title?: string;
}

function isValid(q: QuizQuestion | undefined): q is QuizQuestion {
    return (
        !!q &&
        typeof q.question === 'string' &&
        Array.isArray(q.options) &&
        q.options.length >= 2 &&
        Number.isInteger(q.answer) &&
        q.answer >= 0 &&
        q.answer < q.options.length
    );
}

/**
 * Inline self-check quiz written in lesson MDX:
 * <Quiz questions={[{ question: "...", options: ["A", "B"], answer: 0 }]} />
 * Malformed questions are skipped instead of crashing the lesson page.
 */
export function Quiz({ questions = [], title = '自我檢測' }: QuizProps) {
    const list = Array.isArray(questions) ? questions.filter(isValid) : [];
    const [picks, setPicks] = useState<Record<number, number>>({});
    const [checked, setChecked] = useState(false);

    if (list.length === 0) return null;

    const answered = Object.keys(picks).length;
    const score = list.reduce((s, q, i) => s + (picks[i] === q.answer ? 1 : 0), 0);

    return (
        <div className="not-prose my-8 rounded-xl border border-border-primary bg-bg-secondary/80 overflow-hidden">
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border-primary bg-bg-tertiary/50">
                <h4 className="font-bold text-text-primary text-lg">{title}</h4>
                <span className="text-xs text-text-secondary">{answered}/{list.length} 已作答</span>
            </div>

            <ol className="p-5 space-y-6 list-none m-0">
                {list.map((q, qi) => (
                    <li key={qi} className="m-0 p-0">
                        <fieldset>
                            <legend className="font-semibold text-text-primary mb-3 leading-relaxed">
                                {qi + 1}. {q.question}
                            </legend>
                            <div className="grid gap-2">
                                {q.options.map((opt, oi) => {
                                    const picked = picks[qi] === oi;
                                    const right = checked && oi === q.answer;
                                    const wrong = checked && picked && oi !== q.answer;
                                    return (
                                        <label
                                            key={oi}
                                            className={cn(
                                                'flex items-start gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-colors text-base leading-relaxed',
                                                right
                                                    ? 'border-green-500/60 bg-green-500/10 text-green-100'
                                                    : wrong
                                                        ? 'border-red-500/60 bg-red-500/10 text-red-100'
                                                        : picked
                                                            ? 'border-accent-primary bg-accent-primary/10 text-text-primary'
                                                            : 'border-border-primary text-text-secondary hover:border-border-secondary hover:text-text-primary'
                                            )}
                                        >
                                            <input
                                                type="radio"
                                                className="mt-1.5 accent-[#2f81f7]"
                                                name={`quiz-${qi}`}
                                                checked={picked}
                                                onChange={() => {
                                                    setPicks((p) => ({ ...p, [qi]: oi }));
                                                    setChecked(false);
                                                }}
                                            />
                                            <span className="flex-1">{opt}</span>
                                            {right && <CheckCircle2 size={18} className="text-green-400 shrink-0 mt-1" />}
                                            {wrong && <XCircle size={18} className="text-red-400 shrink-0 mt-1" />}
                                        </label>
                                    );
                                })}
                            </div>
                            {checked && q.explanation && (
                                <p className="mt-3 text-sm text-text-secondary leading-relaxed">{q.explanation}</p>
                            )}
                        </fieldset>
                    </li>
                ))}
            </ol>

            <div className="flex flex-wrap items-center gap-3 px-5 py-4 border-t border-border-primary">
                <button
                    type="button"
                    onClick={() => setChecked(true)}
                    disabled={answered === 0}
                    className="px-4 py-2 rounded-lg bg-accent-primary text-white font-semibold text-sm hover:bg-accent-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                    對答案
                </button>
                {checked && (
                    <>
                        <span className="text-sm text-text-primary">
                            答對 {score} / {list.length}
                        </span>
                        <button
                            type="button"
                            onClick={() => { setPicks({}); setChecked(false); }}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
                        >
                            <RotateCcw size={14} /> 重新作答
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
