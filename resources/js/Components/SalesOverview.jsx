import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import DateRangePicker from '@/Components/DateRangePicker';
import {
    GRANS, METRICS, PRESETS, allowedGrans, bucketTitle, defaultGran, formatRange, granReason,
    minFrom, niceScale, pct, today, useSalesSummary,
} from '@/lib/sales';

const STORE_KEY = 'lunar_sales_filters';
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const H = 240; // plot height (px)
const PAD = 22; // room above the plot for value labels
const LABEL_W = { hour: 40, day: 72, week: 48, month: 64, year: 40 };

const TYPES = [
    { id: 'bar', label: 'Bar', icon: <path d="M4 20V11M10 20V5M16 20v-7M21 20H3" /> },
    { id: 'line', label: 'Line', icon: <path d="M3 17l5-6 4 3 8-9" /> },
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
    };
}

function writeFilters(f) {
    const q = new URLSearchParams(window.location.search);
    ['range', 'from', 'to', 'gran', 'metric', 'type'].forEach((k) => q.delete(k));
    q.set('range', f.range);
    if (f.range === 'custom') {
        q.set('from', f.from);
        q.set('to', f.to);
    }
    if (f.gran) q.set('gran', f.gran);
    q.set('metric', f.metric);
    q.set('type', f.type);
    // keep Inertia's page state in history.state
    window.history.replaceState(window.history.state, '', `${window.location.pathname}?${q}`);
    try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ range: f.range, from: f.from, to: f.to, gran: f.gran, metric: f.metric, type: f.type }));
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

function RangeMenu({ f, label, onChange }) {
    const [custom, setCustom] = useState(false);
    return (
        <Popover className="min-w-0">
            {({ close }) => (
                <>
                    <PopoverButton
                        onClick={() => setCustom(false)}
                        aria-label={`Rentang tanggal: ${label}`}
                        className="flex items-center gap-2 max-w-full bg-dark border border-border rounded-xl px-2.5 sm:px-3 py-2 text-xs font-semibold text-text-primary hover:border-text-muted transition-colors"
                    >
                        <svg className="hidden sm:block w-4 h-4 shrink-0 text-text-secondary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
                        {/* Phones drop the year when it is the current one: "5 Nov – 4 Des" */}
                        <span className="truncate tabular-nums sm:hidden">{shortLabel(label)}</span>
                        <span className="truncate tabular-nums hidden sm:inline">{label}</span>
                        <svg className="hidden sm:block w-3 h-3 shrink-0 text-text-secondary" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
                    </PopoverButton>
                    <PopoverPanel
                        anchor={{ to: 'bottom start', gap: 8, padding: 16 }}
                        className="z-50 rounded-2xl border border-border bg-surface shadow-xl"
                    >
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
                    </PopoverPanel>
                </>
            )}
        </Popover>
    );
}

function GranControl({ value, from, to, onChange }) {
    return (
        <div role="group" aria-label="Granularitas" className="flex shrink-0 bg-dark p-1 rounded-xl border border-border">
            {GRANS.map((g, i) => {
                const reason = from ? granReason(from, to, g.id) : null;
                const on = value === g.id;
                const tipSide = i === 0 ? 'left-0' : i >= GRANS.length - 2 ? 'right-0' : 'left-1/2 -translate-x-1/2';
                return (
                    <span key={g.id} className="relative group/tip">
                        <button
                            type="button"
                            aria-pressed={on}
                            aria-disabled={reason ? true : undefined}
                            aria-describedby={reason ? `gran-tip-${g.id}` : undefined}
                            onClick={() => !reason && onChange(g.id)}
                            className={`px-1.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                                on ? 'bg-primary text-on-primary'
                                : reason ? 'text-text-muted/50 cursor-not-allowed'
                                : 'text-text-secondary hover:text-text-primary'
                            }`}
                        >
                            <span className="sm:hidden">{g.short}</span>
                            <span className="hidden sm:inline">{g.label}</span>
                        </button>
                        {reason && (
                            <span
                                id={`gran-tip-${g.id}`}
                                role="tooltip"
                                className={`hidden group-hover/tip:block group-focus-within/tip:block absolute z-20 top-full mt-2 ${tipSide} w-44 rounded-md border border-border bg-dark px-2.5 py-1.5 text-[11px] text-text-secondary pointer-events-none`}
                            >
                                {reason}
                            </span>
                        )}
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
                    className={`p-1.5 rounded-lg transition-colors ${value === t.id ? 'bg-primary text-on-primary' : 'text-text-secondary hover:text-text-primary'}`}
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">{t.icon}</svg>
                </button>
            ))}
        </div>
    );
}

// ---- plot ----
function Plot({ data, type }) {
    const { buckets, compare = [], metric, granularity: g } = data;
    const M = METRICS[metric];
    const n = buckets.length;
    const last = n - 1;
    const vals = buckets.map((b) => b.value);
    const prev = buckets.map((_, i) => compare[i]?.value ?? null);
    const isCmp = type === 'compare';
    const maxIdx = vals.reduce((m, v, i) => (v > vals[m] ? i : m), 0);
    const { top, ticks } = niceScale(Math.max(...vals, ...(isCmp ? prev.filter((v) => v != null) : [0])), { integer: M.integer });

    const [ref, width] = useWidth();
    const inner = Math.max(width, n * (type === 'bar' ? 22 : 12));
    const col = inner / n;
    const x = (i) => (i + 0.5) * col;
    const y = (v) => H - (v / top) * H;
    const [active, setActive] = useState(null);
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
    const dataKey = `${data.from}|${data.to}|${g}|${metric}|${type}`;

    // Newest data is on the right: start scrolled there when the chart is wider than the card
    useEffect(() => {
        if (ref.current) ref.current.scrollLeft = ref.current.scrollWidth;
    }, [dataKey, ref]);

    const path = (vs, from, to) => vs.slice(from, to + 1).map((v, j) => `${j ? 'L' : 'M'}${x(from + j)},${y(v)}`).join(' ');
    // A segment that ends in the running period is dashed, the rest solid
    const partial = buckets.findIndex((b) => b.isPartial);
    const solidEnd = partial > 0 ? partial - 1 : last;
    const prevLast = prev.findLastIndex((v) => v != null);
    const showValue = (i) => !isCmp && (i === maxIdx || i === last) && vals[i] > 0;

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
                    <div className="relative" style={{ height: H }}>
                        {/* Gridlines + baseline */}
                        {ticks.map((t) => (
                            <div key={t} className={`absolute inset-x-0 border-t ${t === 0 ? 'border-border' : 'border-dashed border-border/60'}`} style={{ bottom: `${(t / top) * 100}%` }} />
                        ))}

                        {type === 'bar' && buckets.map((b, i) => {
                            const w = Math.min(28, col * 0.6);
                            return (
                                <div
                                    key={`${dataKey}-${i}`}
                                    className={`absolute bottom-0 rounded-t-md origin-bottom motion-safe:animate-bar-grow transition-colors duration-150 ${
                                        b.isPartial ? 'bg-primary' : active === i ? 'bg-primary/75' : 'bg-primary/50'
                                    }`}
                                    style={{ left: x(i) - w / 2, width: w, height: H - y(b.value) }}
                                />
                            );
                        })}

                        {type !== 'bar' && (
                            <svg key={dataKey} width={inner} height={H} className="absolute inset-0 overflow-visible motion-safe:animate-fade-in" aria-hidden="true">
                                {type === 'area' && (
                                    <path d={`${path(vals, 0, last)} L${x(last)},${H} L${x(0)},${H} Z`} className="fill-primary/15" />
                                )}
                                {isCmp && prevLast >= 0 && (
                                    <path d={path(prev, 0, prevLast)} fill="none" className="stroke-text-muted" strokeWidth="2" strokeDasharray="5 4" strokeLinejoin="round" />
                                )}
                                {solidEnd > 0 && <path d={path(vals, 0, solidEnd)} fill="none" className="stroke-primary" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
                                {partial > 0 && <path d={path(vals, partial - 1, partial)} fill="none" className="stroke-primary" strokeWidth="2" strokeDasharray="4 4" />}
                                {active != null && <line x1={x(active)} x2={x(active)} y1={0} y2={H} className="stroke-border" strokeWidth="1" />}
                                {active != null && isCmp && prev[active] != null && (
                                    <circle cx={x(active)} cy={y(prev[active])} r="4" className="fill-text-muted stroke-surface" strokeWidth="2" />
                                )}
                                {[...new Set([active, last])].filter((i) => i != null).map((i) => (
                                    <circle key={i} cx={x(i)} cy={y(vals[i])} r="4" className="fill-primary stroke-surface" strokeWidth="2" />
                                ))}
                            </svg>
                        )}

                        {buckets.map((b, i) => showValue(i) && (
                            <span
                                key={`v${i}`}
                                className="absolute pb-1.5 text-[11px] font-medium text-text-primary tabular-nums whitespace-nowrap -translate-x-1/2"
                                style={{ left: Math.min(Math.max(x(i), 24), inner - 24), bottom: H - y(b.value) + (type === 'bar' ? 0 : 4) }}
                            >
                                {M.short(b.value)}
                            </span>
                        ))}

                        {/* Hit areas: hover with a mouse, tap on touch */}
                        {buckets.map((b, i) => (
                            <div
                                key={`h${i}`}
                                className="absolute top-0 bottom-0 cursor-pointer"
                                style={{ left: i * col, width: col }}
                                onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                                onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
                                onPointerDown={(e) => e.pointerType !== 'mouse' && setActive((a) => (a === i ? null : i))}
                            />
                        ))}

                        {active != null && (
                            <Tooltip range={[data.from, data.to]}
                                b={buckets[active]} g={g} M={M} isCmp={isCmp}
                                prevBucket={buckets[active - 1]} cmp={compare[active]}
                                style={active < n / 2 ? { left: Math.max(0, active * col) } : { right: Math.max(0, inner - (active + 1) * col) }}
                            />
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

function Tooltip({ b, g, M, isCmp, prevBucket, cmp, style, range }) {
    let extra = null;
    if (isCmp && cmp) {
        const diff = b.value - cmp.value;
        extra = (
            <>
                <div className="text-text-secondary">Sebelumnya ({cmp.label}): <span className="text-text-primary">{M.full(cmp.value)}</span></div>
                <div className="text-text-secondary">
                    Selisih: {diff > 0 ? '+' : ''}{M.full(diff)}{cmp.value > 0 && ` (${pct.format(diff / cmp.value)})`}
                </div>
            </>
        );
    } else if (!isCmp && prevBucket && prevBucket.value > 0) {
        extra = <div className="text-text-secondary">{pct.format(b.value / prevBucket.value - 1)} vs {prevBucket.label}</div>;
    }
    return (
        <div className="absolute top-0 z-10 whitespace-nowrap tabular-nums bg-dark border border-border text-xs py-2 px-3 rounded-md pointer-events-none" style={style}>
            <div className="text-text-secondary">{bucketTitle(b.start, g, ...range)}{b.isPartial && ' · berjalan'}</div>
            <div className="text-text-primary font-semibold">{M.full(b.value)}</div>
            {extra}
        </div>
    );
}

// ---- card ----
export default function SalesOverview() {
    const [f, setF] = useState(readFilters);
    useEffect(() => writeFilters(f), [f]);

    const { data, loading, error, retry } = useSalesSummary({
        from: f.from, to: f.to, granularity: f.gran, metric: f.metric, compare: 'previous',
    });

    // "Semua waktu" only learns its start date (and the granularity used) from the response
    const from = f.from ?? (f.range === 'all' && data && !f.from ? data.from : null);
    const gran = f.from ? f.gran : (data?.granularity ?? f.gran);

    const setRange = (range, rFrom, rTo) => setF((s) => ({
        ...s, range, from: rFrom, to: rTo,
        gran: rFrom ? (allowedGrans(rFrom, rTo).includes(s.gran) ? s.gran : defaultGran(rFrom, rTo)) : s.gran,
    }));

    const M = METRICS[data?.metric ?? f.metric];
    const rangeText = data ? formatRange(data.from, data.to) : from ? formatRange(from, f.to) : 'Semua waktu';
    const compareText = data?.compareFrom ? formatRange(data.compareFrom, data.compareTo) : null;
    const empty = data && data.totalOrders === 0;
    const total = !data ? '–' : data.metric === 'aov' && empty ? '–' : M.full(data.total);
    const typeLabel = TYPES.find((t) => t.id === f.type).label.toLowerCase();
    const summary = data && !empty
        ? `Grafik ${typeLabel} ${M.label.toLowerCase()} ${GRANS.find((x) => x.id === data.granularity).label.toLowerCase()}, ${rangeText}. `
            + `Total ${total}${data.changePct != null ? `, ${pct.format(data.changePct)} dibanding ${compareText}` : ''}. `
            + `Tertinggi ${data.buckets.reduce((a, b) => (b.value > a.value ? b : a)).label}.`
        : '';

    return (
        <div className="lg:col-span-2 bg-surface border border-border rounded-3xl p-4 sm:p-6 lg:p-8 flex flex-col min-w-0">
            <h3 className="text-lg font-bold text-text-primary">Sales Overview</h3>

            {/* Mobile: range + granularity on top, metric + chart type below */}
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="flex items-center gap-2 min-w-0">
                    <RangeMenu f={f} label={rangeText} onChange={setRange} />
                    <GranControl value={gran} from={from} to={f.to} onChange={(g) => setF((s) => ({ ...s, gran: g }))} />
                </div>
                <div className="flex items-center gap-2">
                    <label htmlFor="sales-metric" className="sr-only">Metrik</label>
                    <select
                        id="sales-metric"
                        value={f.metric}
                        onChange={(e) => setF((s) => ({ ...s, metric: e.target.value }))}
                        className="min-w-0 flex-1 sm:flex-none bg-dark border-border rounded-xl text-xs font-semibold text-text-primary py-2 pl-3 pr-8 focus:border-primary focus:ring-primary"
                    >
                        {Object.entries(METRICS).map(([id, m]) => <option key={id} value={id}>{m.label}</option>)}
                    </select>
                    <TypeControl value={f.type} onChange={(t) => setF((s) => ({ ...s, type: t }))} />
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
                        {compareText && (data.changePct != null ? ` dibanding ${compareText}` : `, tidak ada data pembanding (${compareText})`)}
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
                            <Plot data={data} type={f.type} />
                        </div>
                        <Legend data={data} type={f.type} rangeText={rangeText} compareText={compareText} />
                        <DataTable data={data} M={M} />
                    </div>
                )}
            </div>
        </div>
    );
}

function Legend({ data, type, rangeText, compareText }) {
    if (type === 'compare') {
        return (
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-text-secondary">
                <span className="flex items-center gap-2"><svg width="18" height="4" aria-hidden="true"><path d="M0 2h18" className="stroke-primary" strokeWidth="2" /></svg>{rangeText}</span>
                <span className="flex items-center gap-2"><svg width="18" height="4" aria-hidden="true"><path d="M0 2h18" className="stroke-text-muted" strokeWidth="2" strokeDasharray="5 3" /></svg>{compareText}</span>
            </div>
        );
    }
    const running = data.buckets.find((b) => b.isPartial);
    if (!running) return null;
    return (
        <p className="mt-3 flex items-start gap-2 text-xs text-text-muted">
            <span className="w-2.5 h-2.5 mt-0.5 rounded-sm bg-primary shrink-0" />
            {running.label} masih berjalan. Belum bisa dibandingkan langsung dengan periode penuh.
        </p>
    );
}

function DataTable({ data, M }) {
    const cmp = data.compare ?? [];
    // sr-only goes on a wrapper: a <table> can't be clipped to 1px, so it kept its full height and stretched the page scroll
    return (
        <div className="sr-only">
        <table>
            <caption>{M.label} {formatRange(data.from, data.to)}</caption>
            <thead>
                <tr>
                    <th scope="col">Periode</th>
                    <th scope="col">{M.label}</th>
                    <th scope="col">Periode sebelumnya</th>
                    <th scope="col">{M.label} sebelumnya</th>
                </tr>
            </thead>
            <tbody>
                {data.buckets.map((b, i) => (
                    <tr key={b.start}>
                        <th scope="row">{bucketTitle(b.start, data.granularity, data.from, data.to)}{b.isPartial && ' (berjalan)'}</th>
                        <td>{M.full(b.value)}</td>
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
