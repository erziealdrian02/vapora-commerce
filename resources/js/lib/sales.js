// Date ranges, granularity rules and the fetch hook for the dashboard sales chart.
// Dates are 'YYYY-MM-DD' strings for calendar days in Asia/Jakarta.
// The granularity rules mirror app/Sales/SalesSummary.php; change both together.
import { useEffect, useState } from 'react';
import { rupiah, rupiahShort } from '@/lib/money';

export const TZ = 'Asia/Jakarta';
export const MAX_POINTS = 120;
export const MAX_YEARS = 5;
export const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const DAYS_LONG = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

// ---- date strings (UTC Date objects used only for calendar arithmetic) ----
const toDate = (s) => new Date(`${s}T00:00:00Z`);
const toStr = (d) => d.toISOString().slice(0, 10);
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
export const addDays = (s, n) => {
    const d = toDate(s);
    d.setUTCDate(d.getUTCDate() + n);
    return toStr(d);
};
export const addMonths = (s, n) => {
    const [y, m, d] = s.split('-').map(Number);
    const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
    return toStr(new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))));
};
export const weekday = (s) => toDate(s).getUTCDay(); // 0 = Sunday
export const dayCount = (from, to) => Math.round((toDate(to) - toDate(from)) / 864e5) + 1;
export const minFrom = (to) => addDays(addMonths(to, -12 * MAX_YEARS), 1);

const dayParts = (s) => {
    const [y, m, d] = s.split('-').map(Number);
    return { y, m, d };
};

/** "5 Nov – 4 Des 2026", "4 Des 2026", "28 Des 2025 – 3 Jan 2026" */
export function formatRange(from, to) {
    const a = dayParts(from);
    const b = dayParts(to);
    const end = `${b.d} ${MONTHS[b.m - 1]} ${b.y}`;
    if (from === to) return end;
    return `${a.d} ${MONTHS[a.m - 1]}${a.y !== b.y ? ` ${a.y}` : ''} – ${end}`;
}

// ---- presets ----
export const PRESETS = [
    { id: 'today', label: 'Hari ini', range: (t) => [t, t] },
    { id: '7d', label: '7 hari terakhir', range: (t) => [addDays(t, -6), t] },
    { id: '30d', label: '30 hari terakhir', range: (t) => [addDays(t, -29), t] },
    { id: 'mtd', label: 'Bulan ini', range: (t) => [`${t.slice(0, 8)}01`, t] },
    { id: 'lm', label: 'Bulan lalu', range: (t) => { const end = addDays(`${t.slice(0, 8)}01`, -1); return [`${end.slice(0, 8)}01`, end]; } },
    { id: '3m', label: '3 bulan terakhir', range: (t) => [addDays(addMonths(t, -3), 1), t] },
    { id: '6m', label: '6 bulan terakhir', range: (t) => [addDays(addMonths(t, -6), 1), t] },
    { id: 'ytd', label: 'Tahun ini', range: (t) => [`${t.slice(0, 4)}-01-01`, t] },
    { id: 'ly', label: 'Tahun lalu', range: (t) => { const y = Number(t.slice(0, 4)) - 1; return [`${y}-01-01`, `${y}-12-31`]; } },
    // from = null: the server starts at the first sale (max 5 years back)
    { id: 'all', label: 'Semua waktu', range: (t) => [null, t] },
];

// ---- granularity ----
export const GRANS = [
    { id: 'hour', label: 'Per Jam', short: 'Jam' },
    { id: 'day', label: 'Harian', short: 'Hari' },
    { id: 'week', label: 'Mingguan', short: 'Mgg' },
    { id: 'month', label: 'Bulanan', short: 'Bln' },
    { id: 'year', label: 'Tahunan', short: 'Thn' },
];

export function pointCount(from, to, g) {
    const days = dayCount(from, to);
    const a = dayParts(from);
    const b = dayParts(to);
    if (g === 'hour') return days * 24;
    if (g === 'day') return days;
    if (g === 'week') return Math.ceil(dayCount(addDays(from, -((weekday(from) + 6) % 7)), to) / 7);
    if (g === 'month') return (b.y - a.y) * 12 + b.m - a.m + 1;
    return b.y - a.y + 1;
}

const baseGrans = (days) => (days <= 2 ? ['hour', 'day'] : days <= 31 ? ['day', 'week'] : days <= 366 ? ['day', 'week', 'month'] : ['week', 'month', 'year']);

export function allowedGrans(from, to) {
    return baseGrans(dayCount(from, to)).filter((g) => pointCount(from, to, g) <= MAX_POINTS);
}

/** Coarsest allowed granularity that still gives 7+ points, else the finest allowed. */
export function defaultGran(from, to) {
    const allowed = allowedGrans(from, to);
    return [...allowed].reverse().find((g) => pointCount(from, to, g) >= 7) ?? allowed[0];
}

/** Why a granularity is disabled, for its tooltip (null when allowed). */
export function granReason(from, to, g) {
    const days = dayCount(from, to);
    if (!baseGrans(days).includes(g)) {
        return {
            hour: 'Hanya untuk rentang 2 hari atau kurang',
            day: 'Tidak tersedia untuk rentang lebih dari 1 tahun',
            week: 'Butuh rentang lebih dari 2 hari',
            month: 'Butuh rentang lebih dari 31 hari',
            year: 'Butuh rentang lebih dari 1 tahun',
        }[g];
    }
    const n = pointCount(from, to, g);
    return n > MAX_POINTS ? `Terlalu banyak titik (${n}), maksimal ${MAX_POINTS}` : null;
}

// ---- metrics ----
const int = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const intShort = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 });
export const pct = new Intl.NumberFormat('id-ID', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' });

// option: shorter text for the metric select, so all controls fit one row from 768px
export const METRICS = {
    revenue: { label: 'Pendapatan', option: 'Pendapatan', full: rupiah, short: rupiahShort },
    orders: { label: 'Jumlah Order', option: 'Jumlah order', full: (v) => int.format(v), short: (v) => intShort.format(v), integer: true },
    aov: { label: 'Rata-rata per Order', option: 'Rata-rata order', full: rupiah, short: rupiahShort },
};

/**
 * What a summary was compared with: "kemarin s/d 14:30", "Jumat lalu s/d 14:30", "1 Nov – 4 Nov 2026 s/d 14:30".
 * compareUntil is set by the server when the comparison stops early to match a running period.
 */
export function compareText(d) {
    if (!d?.compareFrom) return null;
    const t = today();
    const one = d.compareFrom === d.compareTo;
    const range = one && d.compareFrom === addDays(t, -1) ? 'kemarin'
        : one && d.compareFrom === addDays(t, -7) ? `${DAYS_LONG[weekday(d.compareFrom)]} lalu`
        : formatRange(d.compareFrom, d.compareTo);
    return `${range}${d.compareUntil ? ` s/d ${d.compareUntil.slice(11, 16)}` : ''}`;
}

// Axis top rounded up to 1/2/2.5/5 x 10^n, so the tallest point is not always at 100%
export function niceScale(max, { steps = 4, integer = false } = {}) {
    const raw = (max || 1) / steps;
    const mag = 10 ** Math.floor(Math.log10(raw));
    let step = [1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) * mag;
    if (integer) step = Math.max(1, Math.ceil(step));
    const count = Math.max(1, Math.ceil(max / step));
    return { top: count * step, ticks: Array.from({ length: count + 1 }, (_, i) => i * step) };
}

/**
 * Full tooltip title for a bucket. `start` is ISO with +07:00, so its digits are Jakarta wall time.
 * Week/month/year buckets cut off by the range (from, to) show only the days that count.
 */
export function bucketTitle(start, g, from = null, to = null) {
    const s = start.slice(0, 10);
    const { y, m, d } = dayParts(s);
    if (g === 'hour') return `${DAYS[weekday(s)]} ${d} ${MONTHS[m - 1]}, ${start.slice(11, 13)}:00–${String((Number(start.slice(11, 13)) + 1) % 24).padStart(2, '0')}:00`;
    if (g === 'day') return `${DAYS_LONG[weekday(s)]}, ${d} ${MONTHS[m - 1]} ${y}`;
    const end = g === 'week' ? addDays(s, 6) : g === 'month' ? addDays(addMonths(s, 1), -1) : `${y}-12-31`;
    const a = from && s < from ? from : s;
    const b = to && end > to ? to : end;
    if (g === 'week') return `Minggu ${formatRange(a, b)}`;
    if (a !== s || b !== end) return formatRange(a, b);
    return g === 'month' ? `${MONTHS_LONG[m - 1]} ${y}` : String(y);
}

// ---- fetching ----
/**
 * GET /api/admin/sales/summary, debounced; a newer call aborts the older one.
 * Returns { data, loading, error, retry }. Pass params = null to skip.
 */
export function useSalesSummary(params, { debounce = 250 } = {}) {
    const [state, setState] = useState({ data: null, loading: true, error: null });
    const [attempt, setAttempt] = useState(0);
    const qs = params ? new URLSearchParams(Object.entries(params).filter(([, v]) => v != null)).toString() : null;

    useEffect(() => {
        if (qs == null) return undefined;
        const ctrl = new AbortController();
        setState((s) => ({ ...s, loading: true, error: null }));
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(`/api/admin/sales/summary?${qs}`, {
                    signal: ctrl.signal,
                    credentials: 'same-origin',
                    headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                });
                const body = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(body.message || `Gagal memuat data (${res.status})`);
                setState({ data: body, loading: false, error: null });
            } catch (e) {
                if (e.name !== 'AbortError') setState((s) => ({ ...s, loading: false, error: e.message }));
            }
        }, debounce);
        return () => {
            clearTimeout(timer);
            ctrl.abort();
        };
    }, [qs, attempt, debounce]);

    return { ...state, retry: () => setAttempt((n) => n + 1) };
}
