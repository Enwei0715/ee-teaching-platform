'use client';

import { useState, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/*
 * Components listed in the EEMaster content spec (v15.4) that were not registered
 * in mdx-components. An unregistered capitalized tag makes MDX throw
 * "Expected component X to be defined", which takes the whole lesson down.
 */

const isSafeUrl = (url?: string) => !!url && /^(https?:\/\/|\/)/.test(url);

export function Link({ href, children }: { href?: string; children?: ReactNode }) {
    if (!href) return <>{children}</>;
    const fixed = /^(https?:\/\/|\/|#)/.test(href) ? href : `https://${href}`;
    const external = /^https?:\/\//.test(fixed);
    return (
        <a
            href={fixed}
            className="text-accent-primary hover:text-accent-primary/80 underline decoration-2 underline-offset-2 transition-colors"
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
            {children}
        </a>
    );
}

export function Spoiler({ children, label = '先自己想一想，再點開答案' }: { children?: ReactNode; label?: string }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="not-prose my-6 rounded-lg border border-dashed border-border-secondary/60 overflow-hidden">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                className="w-full text-left px-4 py-3 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/50 transition-colors"
            >
                {open ? '收起' : label}
            </button>
            {open && <div className="px-4 pb-4 pt-1 text-text-primary leading-relaxed">{children}</div>}
        </div>
    );
}

export function Tooltip({ text, children }: { text?: string; children?: ReactNode }) {
    return (
        <span className="relative group inline-block border-b border-dotted border-text-secondary cursor-help" tabIndex={0}>
            {children}
            {text && (
                <span
                    role="tooltip"
                    className="pointer-events-none absolute left-1/2 bottom-full mb-2 -translate-x-1/2 w-max max-w-xs rounded-md bg-bg-tertiary border border-border-primary px-3 py-1.5 text-xs text-text-primary shadow-lg opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity z-20"
                >
                    {text}
                </span>
            )}
        </span>
    );
}

export function Video({ src, title }: { src?: string; title?: string }) {
    if (!isSafeUrl(src)) return null;
    return (
        <video
            src={src}
            controls
            preload="metadata"
            title={title}
            className="not-prose my-8 w-full rounded-xl border border-border-primary bg-black"
        />
    );
}

export function Audio({ src, title }: { src?: string; title?: string }) {
    if (!isSafeUrl(src)) return null;
    return <audio src={src} controls preload="metadata" title={title} className="not-prose my-6 w-full" />;
}

function Embed({ src, title }: { src: string; title: string }) {
    return (
        <div className="not-prose relative w-full h-0 pb-[60%] my-8 rounded-xl overflow-hidden border border-border-primary bg-bg-secondary">
            <iframe
                src={src}
                title={title}
                loading="lazy"
                className="absolute inset-0 w-full h-full"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
        </div>
    );
}

const safeId = (id?: string) => (id && /^[A-Za-z0-9_-]+$/.test(id) ? id : null);

export function CodePen({ id, user = 'anon', tab = 'result' }: { id?: string; user?: string; tab?: string }) {
    const pen = safeId(id);
    const who = safeId(user) || 'anon';
    if (!pen) return null;
    return <Embed src={`https://codepen.io/${who}/embed/${pen}?default-tab=${encodeURIComponent(tab)}`} title="CodePen" />;
}

export function CodeSandbox({ id }: { id?: string }) {
    const box = safeId(id);
    if (!box) return null;
    return <Embed src={`https://codesandbox.io/embed/${box}`} title="CodeSandbox" />;
}

type Row = Record<string, string | number>;

/**
 * Minimal dependency-free chart.
 * data: [{ x: "1kHz", gain: -3, phase: -45 }, ...] — the first key is the x label,
 * every numeric key after it is a series.
 */
export function Chart({ type = 'line', data, height = 260 }: { type?: 'line' | 'bar'; data?: Row[]; height?: number }) {
    if (!Array.isArray(data) || data.length === 0 || typeof data[0] !== 'object') return null;
    const keys = Object.keys(data[0]);
    const xKey = keys[0];
    const series = keys.slice(1).filter((k) => data.every((r) => typeof r[k] === 'number'));
    if (series.length === 0) return null;

    const colors = ['#2f81f7', '#a371f7', '#3fb950', '#d29922', '#f85149'];
    const W = 640, H = height, P = { l: 48, r: 16, t: 16, b: 36 };
    const values = data.flatMap((r) => series.map((k) => r[k] as number));
    const min = Math.min(0, ...values), max = Math.max(...values);
    const span = max - min || 1;
    const y = (v: number) => P.t + (H - P.t - P.b) * (1 - (v - min) / span);
    const step = (W - P.l - P.r) / data.length;
    const xc = (i: number) => P.l + step * (i + 0.5);
    const ticks = Array.from({ length: 5 }, (_, i) => min + (span * i) / 4);

    return (
        <figure className="not-prose my-8 rounded-xl border border-border-primary bg-bg-secondary p-4">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`${series.join(', ')} chart`}>
                {ticks.map((t, i) => (
                    <g key={i}>
                        <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="#30363d" strokeWidth={1} />
                        <text x={P.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#8b949e">{Number(t.toFixed(2))}</text>
                    </g>
                ))}
                {data.map((r, i) => (
                    <text key={i} x={xc(i)} y={H - 12} textAnchor="middle" fontSize="11" fill="#8b949e">{String(r[xKey])}</text>
                ))}
                {series.map((k, si) => {
                    const c = colors[si % colors.length];
                    if (type === 'bar') {
                        const bw = (step * 0.7) / series.length;
                        return data.map((r, i) => {
                            const v = r[k] as number;
                            const x = xc(i) - (step * 0.35) + bw * si;
                            return <rect key={`${k}-${i}`} x={x} y={Math.min(y(v), y(0))} width={bw - 2} height={Math.abs(y(v) - y(0))} rx={3} fill={c} />;
                        });
                    }
                    const pts = data.map((r, i) => `${xc(i)},${y(r[k] as number)}`).join(' ');
                    return (
                        <g key={k}>
                            <polyline points={pts} fill="none" stroke={c} strokeWidth={2.5} strokeLinejoin="round" />
                            {data.map((r, i) => <circle key={i} cx={xc(i)} cy={y(r[k] as number)} r={3.5} fill={c} />)}
                        </g>
                    );
                })}
            </svg>
            {series.length > 1 && (
                <figcaption className="flex flex-wrap gap-4 mt-2 text-xs text-text-secondary">
                    {series.map((k, si) => (
                        <span key={k} className="flex items-center gap-1.5">
                            <span className={cn('inline-block w-3 h-3 rounded-sm')} style={{ background: colors[si % colors.length] }} />
                            {k}
                        </span>
                    ))}
                </figcaption>
            )}
        </figure>
    );
}
