import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { useEffect } from 'react';
import { useTable } from '@/mock/db';
import { rupiah } from '@/lib/money';
import { MONTHS, addDays, compareText, today, useSalesSummary } from '@/lib/sales';
import SalesOverview, { Delta } from '@/Components/SalesOverview';

const SNAP_KEY = 'lunar_kpi_daily';
const customerOf = (o) => o.customer_name ?? o.shipping_name ?? 'Pelanggan umum';
const itemCount = (o) => (o.items ?? []).reduce((s, i) => s + i.quantity, 0);

/**
 * The value of `key` on the most recent earlier day this browser saw, so a count can say "−1 dari kemarin".
 * shortcut: per-browser localStorage snapshot, because neither the mock nor MySQL keeps stock or status history;
 * move to a daily snapshot table when orders and stock live in the backend.
 */
function useEarlierValue(key, value) {
    const t = today();
    let snaps = {};
    try { snaps = JSON.parse(localStorage.getItem(SNAP_KEY)) || {}; } catch { /* storage blocked: no comparison */ }
    const day = Object.keys(snaps[key] ?? {}).filter((d) => d < t).sort().pop();

    useEffect(() => {
        try {
            const all = JSON.parse(localStorage.getItem(SNAP_KEY)) || {};
            const days = { ...(all[key] ?? {}), [t]: value };
            // keep two weeks
            Object.keys(days).sort().slice(0, -14).forEach((d) => delete days[d]);
            localStorage.setItem(SNAP_KEY, JSON.stringify({ ...all, [key]: days }));
        } catch { /* ignore */ }
    }, [key, value, t]);

    return day ? { value: snaps[key][day], day } : null;
}

/** Absolute change for small counts: "−1 dari kemarin" (green when the change is good). */
function CountDelta({ now, earlier, goodWhenUp }) {
    if (!earlier) return null;
    const diff = now - earlier.value;
    const since = earlier.day === addDays(today(), -1) ? 'kemarin' : `${Number(earlier.day.slice(8))} ${MONTHS[Number(earlier.day.slice(5, 7)) - 1]}`;
    const color = diff === 0 ? 'text-text-secondary' : (diff > 0) === goodWhenUp ? 'text-emerald-400' : 'text-red-400';
    return (
        <span className={`text-xs font-semibold tabular-nums ${color} bg-dark px-2 py-1 rounded-md whitespace-nowrap`}>
            {diff === 0 ? `Sama dengan ${since}` : `${diff > 0 ? '+' : '−'}${Math.abs(diff)} dari ${since}`}
        </span>
    );
}

/** "menunggu 2 hari" */
function waiting(iso) {
    const min = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
    if (min < 1) return 'baru masuk';
    if (min < 60) return `menunggu ${min} menit`;
    if (min < 60 * 24) return `menunggu ${Math.floor(min / 60)} jam`;
    if (min < 60 * 24 * 30) return `menunggu ${Math.floor(min / 1440)} hari`;
    if (min < 60 * 24 * 365) return `menunggu ${Math.floor(min / 43200)} bulan`;
    return `menunggu ${Math.floor(min / 525600)} tahun`;
}

export default function Dashboard() {
    // Live from the mock DB, so editing stock in Barang changes this card
    const lowStock = useTable('products').filter((p) => p.stock < 10).length;

    // Same orders as Pesanan List and POS (mock DB), oldest first: those have waited longest
    const pending = useTable('orders')
        .filter((o) => o.status === 'pending')
        .sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''));

    const pendingBefore = useEarlierValue('pending', pending.length);
    const lowStockBefore = useEarlierValue('lowStock', lowStock);

    // Same endpoint as the chart. While today is running, the server compares with the same time of day.
    const t = today();
    const month = useSalesSummary({ from: `${t.slice(0, 8)}01`, to: t, granularity: 'day', metric: 'revenue', compare: 'previous' }, { debounce: 0 }).data;
    const todayOrders = useSalesSummary({ from: t, to: t, granularity: 'hour', metric: 'orders', compare: 'previous' }, { debounce: 0 }).data;

    const cards = [
        {
            label: 'Pendapatan', period: 'Bulan ini', value: month ? rupiah(month.total) : '–',
            badge: <Delta value={month?.changePct} />, note: month && `vs ${compareText(month)}`,
        },
        {
            label: 'Order Hari Ini', value: todayOrders ? String(todayOrders.total) : '–',
            badge: <Delta value={todayOrders?.changePct} />, note: todayOrders && `vs ${compareText(todayOrders)}`,
        },
        {
            label: 'Menunggu Diproses', value: String(pending.length),
            badge: <CountDelta now={pending.length} earlier={pendingBefore} goodWhenUp={false} />,
            note: pending.length ? `Terlama ${waiting(pending[0].created_at)}` : 'Tidak ada antrean',
        },
        {
            label: 'Stok Menipis', value: String(lowStock),
            badge: <CountDelta now={lowStock} earlier={lowStockBefore} goodWhenUp={false} />,
            note: <span className={lowStock ? 'text-red-400' : 'text-emerald-400'}>{lowStock ? 'Perlu tindakan' : 'Aman'}</span>,
        },
    ];

    return (
        <AdminLayout header="Dashboard Analitik">
            <Head title="Admin Dashboard" />

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {cards.map((stat) => (
                    <div key={stat.label} className="bg-surface border border-border p-6 rounded-3xl shrink-0">
                        <h4 className="text-text-secondary text-sm font-medium mb-3">
                            {stat.label}
                            {stat.period && <span className="text-text-muted font-normal"> · {stat.period}</span>}
                        </h4>
                        <div className="flex flex-wrap items-end justify-between gap-2">
                            <span className="text-3xl font-bold text-text-primary tabular-nums">{stat.value}</span>
                            {stat.badge}
                        </div>
                        <p className="text-xs text-text-muted mt-2 min-h-[1rem] tabular-nums">{stat.note}</p>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                <SalesOverview />

                {/* Pending orders: same rows as the "Menunggu Diproses" card */}
                <div className="bg-surface border border-border rounded-3xl p-6 lg:p-8 flex flex-col">
                    <h3 className="text-lg font-bold text-text-primary mb-6">Pesanan Belum Diproses</h3>

                    {pending.length === 0 ? (
                        <p className="text-sm text-text-muted">Tidak ada pesanan yang menunggu.</p>
                    ) : (
                        <div className="space-y-4">
                            {pending.slice(0, 4).map((order) => (
                                <div key={order.id} className="group bg-dark border border-border p-4 rounded-xl hover:border-primary/50 transition-colors">
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="min-w-0">
                                            <div className="text-secondary text-xs font-mono mb-1">{order.order_number}</div>
                                            <div className="text-text-primary font-semibold text-sm truncate">{customerOf(order)}</div>
                                        </div>
                                        <span className="bg-amber-400/10 text-amber-400 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider">
                                            Menunggu
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-end mt-4 pt-3 border-t border-border/50">
                                        <div className="text-xs text-text-secondary flex gap-2">
                                            <span title={new Date(order.created_at).toLocaleString('id-ID')}>{waiting(order.created_at)}</span>
                                            <span>•</span>
                                            {/* Indonesian nouns don't take a plural: "1 item", "3 item" */}
                                            <span>{itemCount(order)} item</span>
                                        </div>
                                        <div className="text-text-primary font-bold text-sm tabular-nums">
                                            {rupiah(order.grand_total)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <Link
                        href="/admin/orders?status=pending"
                        className="block text-center w-full mt-6 py-3 rounded-xl border border-border text-text-secondary text-sm font-semibold hover:bg-dark hover:text-text-primary transition-colors"
                    >
                        Lihat semua ({pending.length}) &rarr;
                    </Link>
                </div>
            </div>
        </AdminLayout>
    );
}
