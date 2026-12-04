import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import DateRangePicker from '@/Components/DateRangePicker';
import {
    GRANS, METRICS, PRESETS, allowedGrans, bucketTitle, compareText, dayCount, defaultGran, formatRange, granReason,
    minFrom, niceScale, pct, today, useSalesSummary,
} from '@/lib/sales';

const STORE_KEY = 'lunar_sales_filters';
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const H = 240; // plot height (px)
const PAD = 22; // room above the plot for value labels
const LABEL_W = { hour: 40, day: 72, week: 48, month: 64, year: 40 };

const TYPES = [
    { id: 'bar', label: 'Batang', icon: <path d="M4 20V11M10 20V5M16 20v-7M21 20H3" /> },
    { id: 'line', label: 'Garis', icon: <path d="M3 17l5-6 4 3 8-9" /> },
    { id: 'area', label: 'Area', icon: <><path d="M3 17l5-6 4 3 8-9v15H3z" fill="currentColor" fillOpacity=".25" stroke="none" /><path d="M3 17l5-6 4 3 8-9" /></> },
    { id: 'compare', label: 'Perbandingan', icon: <><path d="M3 15l5-5 4 3 8-8" /><path d="M3 19l5-3 4 2 8-5" strokeDasharray="2 2.5" /></> },
];

// Badge colored by meaning: green = good, red = bad (goodWhenUp=false for things like pending orders)
export function Delta({ value, goodWhenUp = true }) {
    if (value == null) return null;
    const color = value === 0 ? 'text-text-secondary' : (value > 0) === goodWhenUp ? 'text-emerald-400' : 'text-red-400';
    return (
        <span className={`text-xs font-semibold tabular-nums ${color} bg-dark px-2 py-1 rounded-md whitespace-nowrap`}>
            {value > 0 ? '↑ ' : value < 0 ? '↓ ' : ''}{pct.format(Math.abs(value)).replace('+', '')}
        </span>
    );
}

// ---- filter state: URL first (shareable), then localStorage, then defaults ----
function readFilters() {
    const q = new URLSearchParams(window.location.search);
    let saved = {};
    if (!q.has('range')) {
        try { saved = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { /* private mode etc. */ }
    }
    const get = (k) => q.get(k) ?? saved[k] ?? null;
    const t = today();
    let range = get('range');
    let from = get('from');
    let to = get('to');
    const customOk = range === 'custom' && DATE.test(from ?? '') && DATE.test(to ?? '') && from <= to && to <= t && from >= minFrom(to);
    if (!customOk) {
        const preset = PRESETS.find((p) => p.id === range) ?? PRESETS.find((p) => p.id === '30d');
        range = preset.id;
        [from, to] = preset.range(t);
    }
    let gran = get('gran');
    if (from && !allowedGrans(from, to).includes(gran)) gran = defaultGran(from, to);
    if (!GRANS.some((g) => g.id === gran)) gran = null; // "Semua waktu": the server picks
    return {
        range, from, to, gran,
        metric: METRICS[get('metric')] ? get('metric') : 'revenue',
        type: TYPES.some((x) => x.id === get('type')) ? get('type') : 'bar',
        ma: String(get('ma')) === '1' || get('ma') === true,
    };
}

function writeFilters(f) {
    const q = new URLSearchParams(window.location.search);
    ['range', 'from', 'to', 'gran', 'metric', 'type', 'ma'].forEach((k) => q.delete(k));
    q.set('range', f.range);
    if (f.range === 'custom') {
        q.set('from', f.from);
        q.set('to', f.to);
    }
    if (f.gran) q.set('gran', f.gran);
    q.set('metric', f.metric);
    q.set('type', f.type);
    if (f.ma) q.set('ma', '1');
    // keep Inertia's page state in history.state
    window.history.replaceState(window.history.state, '', `${window.location.pathname}?${q}`);
    try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ range: f.range, from: f.from, to: f.to, gran: f.gran, metric: f.metric, type: f.type, ma: f.ma ? '1' : null }));
    } catch { /* storage blocked: the URL still holds the filters */ }
}

function useWidth() {
    const ref = useRef(null);
    const [width, setWidth] = useState(0);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        setWidth(el.clientWidth);
        const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    return [ref, width];
}

// ---- controls ----
const shortLabel = (label) => {
    const years = label.match(/\d{4}/g) ?? [];
    return years.length === 1 && years[0] === today().slice(0, 4) ? label.replace(` ${years[0]}`, '') : label;
};

/**
 * Opens below the button; flips above only when below is too short and above has more room.
 * Never runs under the sticky admin <header> or past the viewport: if neither side fits, the panel
 * gets that side's height and scrolls, starting at the top so the first option is always visible.
 */
function PlacePanel({ buttonRef, onPlace, children }) {
    const ref = useRef(null);
    useLayoutEffect(() => {
        const panel = ref.current?.parentElement;
        const btn = buttonRef.current;
        if (!panel || !btn) return;
        const r = btn.getBoundingClientRect();
        const topBound = Math.max(0, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0);
        const below = window.innerHeight - r.bottom - 12;
        const above = r.top - topBound - 12;
        const h = panel.scrollHeight + panel.offsetHeight - panel.clientHeight; // content + borders, or it scrolls by 2px
        const up = h > below && above > below;
        onPlace({ up, maxH: Math.min(h, Math.max(120, up ? above : below)) });
        panel.scrollTop = 0;
    }, [buttonRef, onPlace]);
    return <div ref={ref}>{children}</div>;
}

function RangeMenu({ f, label, onChange }) {
    const [custom, setCustom] = useState(false);
    const [place, setPlace] = useState({ up: false, maxH: null });
    const buttonRef = useRef(null);
    return (
        <Popover className="relative min-w-0">
            {({ close }) => (
                <>
                    <PopoverButton
                        ref={buttonRef}
                        onClick={() => setCustom(false)}
                        aria-label={`Rentang tanggal: ${label}`}
                        className="flex items-center gap-2 max-w-full bg-dark border border-border rounded-xl px-2.5 2xl:px-3 py-2 text-xs font-semibold text-text-primary hover:border-text-muted transition-colors"
                    >
                        <svg className="hidden 2xl:block w-4 h-4 shrink-0 text-text-secondary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
                        {/* Narrower screens drop the year when it is the current one: "5 Nov – 4 Des" */}
                        <span className="truncate tabular-nums 2xl:hidden">{shortLabel(label)}</span>
                        <span className="truncate tabular-nums hidden 2xl:inline">{label}</span>
                        <svg className="hidden sm:block w-3 h-3 shrink-0 text-text-secondary" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
                    </PopoverButton>
                    <PopoverPanel
                        className={`absolute left-0 z-40 overflow-y-auto overscroll-contain rounded-2xl border border-border bg-surface shadow-xl ${place.up ? 'bottom-full mb-2' : 'top-full mt-2'}`}
                        style={{ maxHeight: place.maxH ?? undefined }}
                    >
                        <PlacePanel key={custom ? 'custom' : 'presets'} buttonRef={buttonRef} onPlace={setPlace}>
                            {custom ? (
                                <DateRangePicker
                                    from={f.range === 'custom' ? f.from : null}
                                    to={f.range === 'custom' ? f.to : null}
                                    max={today()}
                                    onCancel={() => setCustom(false)}
                                    onApply={(from, to) => { onChange('custom', from, to); close(); }}
                                />
                            ) : (
                                <ul className="p-1.5 w-56">
                                    {[...PRESETS, { id: 'custom', label: 'Kustom…' }].map((p) => (
                                        <li key={p.id}>
                                            <button
                                                type="button"
                                                aria-current={f.range === p.id || undefined}
                                                onClick={() => {
                                                    if (p.id === 'custom') return setCustom(true);
                                                    const [from, to] = p.range(today());
                                                    onChange(p.id, from, to);
                                                    close();
                                                }}
                                                className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                                                    f.range === p.id ? 'text-text-primary bg-raised' : 'text-text-secondary hover:bg-raised hover:text-text-primary'
                                                }`}
                                            >
                                                {p.label}
                                                {f.range === p.id && <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" /></svg>}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </PlacePanel>
                    </PopoverPanel>
                </>
            )}
        </Popover>
    );
}

/** Small hover/focus tooltip explaining why a control is disabled. */
function DisabledTip({ id, side, children }) {
    return (
        <span
            id={id}
            role="tooltip"
            className={`hidden group-hover/tip:block group-focus-within/tip:block absolute z-20 top-full mt-2 ${side} w-44 rounded-md border border-border bg-dark px-2.5 py-1.5 text-[11px] text-text-secondary pointer-events-none`}
        >
            {children}
        </span>
    );
}

function GranControl({ value, from, to, onChange }) {
    return (
        <div role="group" aria-label="Granularitas" className="flex shrink-0 bg-dark p-1 rounded-xl border border-border">
            {GRANS.map((g, i) => {
                const reason = from ? granReason(from, to, g.id) : null;
                const on = value === g.id;
                const side = i === 0 ? 'left-0' : i >= GRANS.length - 2 ? 'right-0' : 'left-1/2 -translate-x-1/2';
                return (
                    <span key={g.id} className="relative group/tip">
                        <button
                            type="button"
                            aria-pressed={on}
                            aria-label={g.label}
                            aria-disabled={reason ? true : undefined}
                            aria-describedby={reason ? `gran-tip-${g.id}` : undefined}
                            onClick={() => !reason && onChange(g.id)}
                            className={`px-1.5 2xl:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                                on ? 'bg-primary text-on-primary'
                                : reason ? 'text-text-muted/50 cursor-not-allowed'
                                : 'text-text-secondary hover:text-text-primary'
                            }`}
                        >
                            <span className="2xl:hidden">{g.short}</span>
                            <span className="hidden 2xl:inline">{g.label}</span>
                        </button>
                        {reason && <DisabledTip id={`gran-tip-${g.id}`} side={side}>{reason}</DisabledTip>}
                    </span>
                );
            })}
        </div>
    );
}

function TypeControl({ value, onChange }) {
    return (
        <div role="group" aria-label="Jenis chart" className="flex shrink-0 bg-dark p-1 rounded-xl border border-border">
            {TYPES.map((t) => (
                <button
                    key={t.id}
                    type="button"
                    title={t.label}
                    aria-label={t.label}
                    aria-pressed={value === t.id}
                    onClick={() => onChange(t.id)}
                    className={`p-1 sm:p-1.5 rounded-lg transition-colors ${value === t.id ? 'bg-primary text-on-primary' : 'text-text-secondary hover:text-text-primary'}`}
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">{t.icon}</svg>
                </button>
            ))}
        </div>
    );
}

/** "Rata-rata 7 hari" toggle; icon only until 2xl so the controls fit one row from 768px. */
function MaToggle({ on, reason, onChange }) {
    return (
        <span className="relative group/tip shrink-0">
            <button
                type="button"
                aria-pressed={on && !reason}
                aria-label="Rata-rata 7 hari"
                title={reason ? undefined : 'Rata-rata 7 hari'}
                aria-disabled={reason ? true : undefined}
                aria-describedby={reason ? 'ma-tip' : undefined}
                onClick={() => !reason && onChange(!on)}
                className={`h-[2.125rem] sm:h-[2.375rem] flex items-center gap-1.5 px-1.5 sm:px-2 rounded-xl border text-xs font-semibold transition-colors ${
                    reason ? 'border-border bg-dark text-text-muted/50 cursor-not-allowed'
                    : on ? 'border-primary bg-primary text-on-primary'
                    : 'border-border bg-dark text-text-secondary hover:text-text-primary'
                }`}
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
                    <path d="M3 16c3-1 4-7 7-7s4 5 7 5 3-3 4-4" />
                    <path d="M3 20h18" strokeOpacity=".4" />
                </svg>
                <span className="hidden 2xl:inline">Rata-rata 7 hari</span>
            </button>
            {reason && <DisabledTip id="ma-tip" side="right-0">{reason}</DisabledTip>}
        </span>
    );
}

// ---- plot ----
function Plot({ data, type, ma }) {
    const { buckets, compare = [], metric, granularity: g } = data;
    const M = METRICS[metric];
    const n = buckets.length;
    const last = n - 1;
    const vals = buckets.map((b) => b.value);
    const prev = buckets.map((_, i) => compare[i]?.value ?? null);
    const isCmp = type === 'compare';
    // With "Rata-rata 7 hari" the average becomes the main line; raw values stay behind it, faint
    const maOn = ma && !isCmp && g === 'day' && buckets[0]?.ma7 !== undefined;
    const avg = maOn ? buckets.map((b) => b.ma7) : null;
    const main = maOn && type !== 'bar' ? avg : vals;
    const maxIdx = main.reduce((m, v, i) => (v > main[m] ? i : m), 0);
    const { top, ticks } = niceScale(Math.max(...vals, ...(isCmp ? prev.filter((v) => v != null) : [0])), { integer: M.integer });

    const [ref, width] = useWidth();
    const inner = Math.max(width, n * (type === 'bar' ? 22 : 12));
    const col = inner / n;
    const x = (i) => (i + 0.5) * col;
    const y = (v) => H - (v / top) * H;
    const [active, setActive] = useState(null);
    const plotRef = useRef(null);
    // X labels every `step` buckets counting back from the newest; edge clamping can still collide, so drop those
    const lw = LABEL_W[g];
    const xLabels = [];
    for (let i = last, edge = Infinity, step = Math.max(1, Math.ceil(lw / col)); i >= 0; i -= step) {
        const left = Math.min(Math.max(x(i) - lw / 2, 0), inner - lw);
        if (left + lw <= edge) {
            xLabels.push([i, left]);
            edge = left;
        }
    }
    const dataKey = `${data.from}|${data.to}|${g}|${metric}|${type}|${maOn}`;

    // Newest data is on the right: start scrolled there when the chart is wider than the card
    useEffect(() => {
        if (ref.current) ref.current.scrollLeft = ref.current.scrollWidth;
    }, [dataKey, ref]);
    // New data or another chart type: drop the tooltip
    useEffect(() => setActive(null), [dataKey]);
    // Touch: a tap outside the chart closes the tooltip
    useEffect(() => {
        if (active == null) return undefined;
        const off = (e) => { if (!plotRef.current?.contains(e.target)) setActive(null); };
        document.addEventListener('pointerdown', off);
        return () => document.removeEventListener('pointerdown', off);
    }, [active]);

    const indexAt = (e) => Math.min(last, Math.max(0, Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left) / col)));
    const path = (vs, from, to) => vs.slice(from, to + 1).map((v, j) => `${j ? 'L' : 'M'}${x(from + j)},${y(v)}`).join(' ');
    // A segment that ends in the running period is dashed, the rest solid
    const partial = buckets.findIndex((b) => b.isPartial);
    const solidEnd = partial > 0 ? partial - 1 : last;
    const prevLast = prev.findLastIndex((v) => v != null);
    // Value labels on the newest point and the highest one, unless the highest sits close enough to collide
    const showValue = (i) => !isCmp && main[i] > 0 && (i === last || (i === maxIdx && x(last) - x(maxIdx) >= 64));
    // The tooltip sits above the highest mark in the column so it never covers one
    const anchorY = (i) => Math.min(y(vals[i]), avg ? y(avg[i]) : H, isCmp && prev[i] != null ? y(prev[i]) : H);

    const mainLine = (vs, cls) => (
        <>
            {solidEnd > 0 && <path d={path(vs, 0, solidEnd)} fill="none" className={cls} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
            {partial > 0 && <path d={path(vs, partial - 1, partial)} fill="none" className={cls} strokeWidth="2" strokeDasharray="4 4" />}
        </>
    );

    return (
        <div className="flex gap-2">
            {/* Y axis */}
            <div className="relative w-12 shrink-0 text-[11px] text-text-muted tabular-nums text-right" style={{ height: H, marginTop: PAD }} aria-hidden="true">
                {ticks.map((t) => (
                    <span key={t} className="absolute right-0 translate-y-1/2 whitespace-nowrap" style={{ bottom: `${(t / top) * 100}%` }}>{M.short(t)}</span>
                ))}
            </div>

            <div ref={ref} className="relative flex-1 min-w-0 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:thin] [scrollbar-color:theme(colors.border)_transparent]">
                <div className="relative" style={{ width: inner, paddingTop: PAD }}>
                    <div
                        ref={plotRef}
                        className="relative cursor-crosshair"
                        style={{ height: H }}
                        onPointerMove={(e) => e.pointerType === 'mouse' && setActive(indexAt(e))}
                        onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
                        onPointerDown={(e) => {
                            if (e.pointerType === 'mouse') return;
                            const i = indexAt(e);
                            setActive((a) => (a === i ? null : i));
                        }}
                    >
                        {/* Gridlines + baseline */}
                        {ticks.map((t) => (
                            <div key={t} className={`absolute inset-x-0 border-t pointer-events-none ${t === 0 ? 'border-border' : 'border-dashed border-border/60'}`} style={{ bottom: `${(t / top) * 100}%` }} />
                        ))}

                        {type === 'bar' && buckets.map((b, i) => {
                            const w = Math.min(28, col * 0.6);
                            return (
                                <div
                                    key={`${dataKey}-${i}`}
                                    className={`absolute bottom-0 rounded-t-md origin-bottom motion-safe:animate-bar-grow transition-colors duration-150 pointer-events-none ${
                                        b.isPartial ? 'bg-primary' : active === i ? 'bg-primary/75' : 'bg-primary/50'
                                    }`}
                                    style={{ left: x(i) - w / 2, width: w, height: H - y(b.value) }}
                                />
                            );
                        })}

                        {(type !== 'bar' || maOn) && (
                            <svg key={dataKey} width={inner} height={H} className="absolute inset-0 overflow-visible pointer-events-none motion-safe:animate-fade-in" aria-hidden="true">
                                {type === 'area' && (
                                    <path d={`${path(main, 0, last)} L${x(last)},${H} L${x(0)},${H} Z`} className="fill-primary/15" />
                                )}
                                {isCmp && prevLast >= 0 && (
                                    <path d={path(prev, 0, prevLast)} fill="none" className="stroke-text-muted" strokeWidth="2" strokeDasharray="5 4" strokeLinejoin="round" />
                                )}
                                {/* Raw daily values behind the average */}
                                {maOn && type !== 'bar' && <path d={path(vals, 0, last)} fill="none" className="stroke-primary/30" strokeWidth="1.5" strokeLinejoin="round" />}
                                {type === 'bar' ? mainLine(avg, 'stroke-text-primary') : mainLine(main, 'stroke-primary')}
                                {active != null && type !== 'bar' && <line x1={x(active)} x2={x(active)} y1={0} y2={H} className="stroke-border" strokeWidth="1" />}
                                {active != null && isCmp && prev[active] != null && (
                                    <circle cx={x(active)} cy={y(prev[active])} r="4" className="fill-text-muted stroke-surface" strokeWidth="2" />
                                )}
                                {type !== 'bar' && [...new Set([active, last])].filter((i) => i != null).map((i) => (
                                    <circle key={i} cx={x(i)} cy={y(main[i])} r="4" className="fill-primary stroke-surface" strokeWidth="2" />
                                ))}
                            </svg>
                        )}

                        {buckets.map((b, i) => showValue(i) && (
                            <span
                                key={`v${i}`}
                                className="absolute pb-1.5 text-[11px] font-medium text-text-primary tabular-nums whitespace-nowrap -translate-x-1/2 pointer-events-none"
                                style={{ left: Math.min(Math.max(x(i), 24), inner - 24), bottom: H - y(main[i]) + (type === 'bar' ? 0 : 4) }}
                            >
                                {M.short(main[i])}
                            </span>
                        ))}

                        {active != null && (
                            <Tooltip key={active} px={x(active)} py={anchorY(active)} scrollRef={ref}>
                                <TooltipBody
                                    b={buckets[active]} g={g} M={M} isCmp={isCmp} range={[data.from, data.to]}
                                    prevBucket={buckets[active - 1]} cmp={compare[active]} avg={maOn ? avg[active] : null}
                                />
                            </Tooltip>
                        )}
                    </div>

                    <div className="relative h-7" aria-hidden="true">
                        {xLabels.map(([i, left]) => (
                            <span
                                key={i}
                                className={`absolute top-2 text-center whitespace-nowrap text-[11px] ${buckets[i].isPartial ? 'text-text-primary font-semibold' : 'text-text-secondary'}`}
                                style={{ width: lw, left }}
                            >
                                {buckets[i].label}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

/**
 * Placed above the point (px, py) and centred on it, clamped to the visible part of the chart.
 * Without room above (a point near the top) it flips beside the point: right, or left at the right edge.
 */
function Tooltip({ px, py, scrollRef, children }) {
    const ref = useRef(null);
    const [pos, setPos] = useState(null);
    useLayoutEffect(() => {
        const el = ref.current;
        const sc = scrollRef.current;
        if (!el || !sc) return;
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const gap = 10;
        const vl = sc.scrollLeft;
        const vr = vl + sc.clientWidth;
        if (py - gap - h >= -PAD) {
            setPos({ top: py - gap - h, left: Math.max(vl, Math.min(px - w / 2, vr - w)) });
        } else {
            setPos({
                top: Math.max(-PAD, Math.min(py - h / 2, H - h)),
                left: px + gap + w <= vr ? px + gap : Math.max(vl, px - gap - w),
            });
        }
    }, [px, py, scrollRef]);
    return (
        <div
            ref={ref}
            className="absolute z-10 whitespace-nowrap tabular-nums bg-dark border border-border text-xs py-2 px-3 rounded-md pointer-events-none"
            style={pos ?? { left: 0, top: 0, visibility: 'hidden' }}
        >
            {children}
        </div>
    );
}

function TooltipBody({ b, g, M, isCmp, prevBucket, cmp, avg, range }) {
    let extra = null;
    if (isCmp && cmp) {
        const diff = b.value - cmp.value;
        extra = (
            <>
                <div className="text-text-secondary">Pembanding ({cmp.label}): <span className="text-text-primary">{M.full(cmp.value)}</span></div>
                <div className="text-text-secondary">
                    Selisih: {diff > 0 ? '+' : ''}{M.full(diff)}{cmp.value > 0 && ` (${pct.format(diff / cmp.value)})`}
                </div>
            </>
        );
    } else if (!isCmp && prevBucket && prevBucket.value > 0) {
        extra = <div className="text-text-secondary">{pct.format(b.value / prevBucket.value - 1)} vs {prevBucket.label}</div>;
    }
    return (
        <>
            <div className="text-text-secondary">{bucketTitle(b.start, g, ...range)}{b.isPartial && ' · berjalan'}</div>
            <div className="text-text-primary font-semibold">{M.full(b.value)}</div>
            {avg != null && <div className="text-text-secondary">Rata-rata 7 hari: <span className="text-text-primary">{M.full(avg)}</span></div>}
            {extra}
        </>
    );
}

// ---- card ----
export default function SalesOverview() {
    const [f, setF] = useState(readFilters);
    useEffect(() => writeFilters(f), [f]);

    // Daily and hourly charts compare with the same weekdays (Friday vs Friday); coarser ones with the period before
    const compareMode = f.gran === 'day' || f.gran === 'hour' ? 'weekday' : 'previous';
    const { data, loading, error, retry } = useSalesSummary({
        from: f.from, to: f.to, granularity: f.gran, metric: f.metric, compare: compareMode,
    });

    // "Semua waktu" only learns its start date (and the granularity used) from the response
    const from = f.from ?? (f.range === 'all' && data && !f.from ? data.from : null);
    const gran = f.from ? f.gran : (data?.granularity ?? f.gran);
    const maReason = gran !== 'day' ? 'Hanya untuk granularitas Harian' : f.type === 'compare' ? 'Tidak tersedia untuk Perbandingan' : null;

    const setRange = (range, rFrom, rTo) => setF((s) => ({
        ...s, range, from: rFrom, to: rTo,
        gran: rFrom ? (allowedGrans(rFrom, rTo).includes(s.gran) ? s.gran : defaultGran(rFrom, rTo)) : s.gran,
    }));

    const M = METRICS[data?.metric ?? f.metric];
    const rangeText = data ? formatRange(data.from, data.to) : from ? formatRange(from, f.to) : 'Semua waktu';
    const versus = compareText(data);
    const weeksBack = data?.compareMode === 'weekday' && data.compareFrom ? (dayCount(data.compareFrom, data.from) - 1) / 7 : 0;
    const empty = data && data.totalOrders === 0;
    const total = !data ? '–' : data.metric === 'aov' && empty ? '–' : M.full(data.total);
    const typeLabel = TYPES.find((t) => t.id === f.type).label.toLowerCase();
    const summary = data && !empty
        ? `Grafik ${typeLabel} ${M.label.toLowerCase()} ${GRANS.find((x) => x.id === data.granularity).label.toLowerCase()}, ${rangeText}. `
            + `Total ${total}${data.changePct != null ? `, ${pct.format(data.changePct)} dibanding ${versus}` : ''}. `
            + `Tertinggi ${data.buckets.reduce((a, b) => (b.value > a.value ? b : a)).label}.`
        : '';

    return (
        <div className="lg:col-span-2 bg-surface border border-border rounded-3xl p-4 sm:p-6 lg:p-8 flex flex-col min-w-0">
            <h3 className="text-lg font-bold text-text-primary">Ringkasan Penjualan</h3>

            {/* Phones: range + granularity on top, metric + chart type below. From 768px: one row. */}
            <div className="mt-4 flex flex-col gap-2 md:flex-row md:items-center">
                <div className="flex items-center gap-2 min-w-0">
                    <RangeMenu f={f} label={rangeText} onChange={setRange} />
                    <GranControl value={gran} from={from} to={f.to} onChange={(g) => setF((s) => ({ ...s, gran: g }))} />
                </div>
                <div className="flex items-center gap-2 min-w-0">
                    <label htmlFor="sales-metric" className="sr-only">Metrik</label>
                    <select
                        id="sales-metric"
                        value={f.metric}
                        onChange={(e) => setF((s) => ({ ...s, metric: e.target.value }))}
                        className="min-w-0 flex-1 md:flex-none bg-dark border-border rounded-xl text-xs font-semibold text-text-primary py-2 pl-3 pr-8 focus:border-primary focus:ring-primary"
                    >
                        {Object.entries(METRICS).map(([id, m]) => <option key={id} value={id}>{m.option}</option>)}
                    </select>
                    <TypeControl value={f.type} onChange={(t) => setF((s) => ({ ...s, type: t }))} />
                    <MaToggle on={f.ma} reason={maReason} onChange={(on) => setF((s) => ({ ...s, ma: on }))} />
                </div>
            </div>

            <div className="mt-6 mb-6 min-h-[3.75rem]">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-2xl font-bold text-text-primary tabular-nums">{total}</span>
                    {data && <Delta value={data.changePct} />}
                </div>
                {data && (
                    <p className="text-xs text-text-secondary mt-1">
                        {M.label} {rangeText}
                        {versus && (data.changePct != null ? ` dibanding ${versus}` : `, tidak ada data pembanding (${versus})`)}
                        {weeksBack > 1 && ` · digeser ${weeksBack} minggu agar harinya sama`}
                    </p>
                )}
            </div>

            <div className="mt-auto relative" aria-busy={loading}>
                {error ? (
                    <div className="grid place-items-center text-center gap-3 rounded-2xl border border-dashed border-border" style={{ height: H + PAD + 28 }}>
                        <div>
                            <p className="text-sm text-text-primary">Data penjualan gagal dimuat</p>
                            <p className="text-xs text-text-muted mt-1">{error}</p>
                            <button type="button" onClick={retry} className="mt-4 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover">
                                Coba lagi
                            </button>
                        </div>
                    </div>
                ) : !data ? (
                    <Skeleton />
                ) : empty ? (
                    <div className="grid place-items-center text-center rounded-2xl border border-dashed border-border" style={{ height: H + PAD + 28 }}>
                        <div>
                            <p className="text-sm text-text-primary">Belum ada penjualan di rentang ini</p>
                            <p className="text-xs text-text-muted mt-1">{rangeText}</p>
                        </div>
                    </div>
                ) : (
                    <div className={`transition-opacity duration-200 ${loading ? 'opacity-50' : ''}`}>
                        <div role="img" aria-label={summary}>
                            <Plot data={data} type={f.type} ma={f.ma && !maReason} />
                        </div>
                        <Legend data={data} type={f.type} ma={f.ma && !maReason} rangeText={rangeText} versus={versus} />
                        <DataTable data={data} M={M} ma={f.ma && !maReason} />
                    </div>
                )}
            </div>
        </div>
    );
}

function LegendLine({ cls, dash, width = 2, children }) {
    return (
        <span className="flex items-center gap-2">
            <svg width="18" height="4" aria-hidden="true"><path d="M0 2h18" className={cls} strokeWidth={width} strokeDasharray={dash} /></svg>
            {children}
        </span>
    );
}

function Legend({ data, type, ma, rangeText, versus }) {
    const running = data.buckets.find((b) => b.isPartial);
    const maOn = ma && data.granularity === 'day';
    return (
        <>
            {(type === 'compare' || maOn) && (
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-text-secondary">
                    {type === 'compare' ? (
                        <>
                            <LegendLine cls="stroke-primary">{rangeText}</LegendLine>
                            <LegendLine cls="stroke-text-muted" dash="5 3">{versus}</LegendLine>
                        </>
                    ) : (
                        <>
                            <LegendLine cls={type === 'bar' ? 'stroke-text-primary' : 'stroke-primary'}>Rata-rata 7 hari</LegendLine>
                            {type === 'bar'
                                ? <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm bg-primary/50" />Per hari</span>
                                : <LegendLine cls="stroke-primary/30" width={1.5}>Per hari</LegendLine>}
                        </>
                    )}
                </div>
            )}
            {running && type !== 'compare' && (
                <p className="mt-3 flex items-start gap-2 text-xs text-text-muted">
                    <span className="w-2.5 h-2.5 mt-0.5 rounded-sm bg-primary shrink-0" />
                    {running.label} masih berjalan. Belum bisa dibandingkan langsung dengan periode penuh.
                </p>
            )}
        </>
    );
}

function DataTable({ data, M, ma }) {
    const cmp = data.compare ?? [];
    const maOn = ma && data.buckets[0]?.ma7 !== undefined;
    // sr-only goes on a wrapper: a <table> can't be clipped to 1px, so it kept its full height and stretched the page scroll
    return (
        <div className="sr-only">
        <table>
            <caption>{M.label} {formatRange(data.from, data.to)}</caption>
            <thead>
                <tr>
                    <th scope="col">Periode</th>
                    <th scope="col">{M.label}</th>
                    {maOn && <th scope="col">Rata-rata 7 hari</th>}
                    <th scope="col">Periode pembanding</th>
                    <th scope="col">{M.label} pembanding</th>
                </tr>
            </thead>
            <tbody>
                {data.buckets.map((b, i) => (
                    <tr key={b.start}>
                        <th scope="row">{bucketTitle(b.start, data.granularity, data.from, data.to)}{b.isPartial && ' (berjalan)'}</th>
                        <td>{M.full(b.value)}</td>
                        {maOn && <td>{M.full(b.ma7)}</td>}
                        <td>{cmp[i] ? bucketTitle(cmp[i].start, data.granularity, data.compareFrom, data.compareTo) : '-'}</td>
                        <td>{cmp[i] ? M.full(cmp[i].value) : '-'}</td>
                    </tr>
                ))}
            </tbody>
        </table>
        </div>
    );
}

function Skeleton() {
    const heights = [45, 60, 38, 72, 55, 80, 50, 66, 42, 70, 58, 76];
    return (
        <div className="flex gap-2" aria-label="Memuat data penjualan" role="status">
            <div className="w-12 shrink-0" />
            <div className="flex-1 flex items-end justify-around border-b border-border" style={{ height: H, marginTop: PAD }}>
                {heights.map((h, i) => <div key={i} className="w-[4%] rounded-t-md bg-raised" style={{ height: `${h}%` }} />)}
            </div>
        </div>
    );
}
