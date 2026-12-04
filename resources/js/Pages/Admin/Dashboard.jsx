import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import { useTable } from '@/mock/db';
import { rupiah } from '@/lib/money';
import { today, useSalesSummary } from '@/lib/sales';
import SalesOverview, { Delta } from '@/Components/SalesOverview';

export default function Dashboard() {
    // Live from the mock DB, so editing stock in Barang changes this card
    const lowStock = useTable('products').filter((p) => p.stock < 10).length;

    // Same endpoint as the chart; each compares with the same elapsed time of the period before
    const t = today();
    const month = useSalesSummary({ from: `${t.slice(0, 8)}01`, to: t, granularity: 'day', metric: 'revenue', compare: 'previous' }, { debounce: 0 }).data;
    const todayOrders = useSalesSummary({ from: t, to: t, granularity: 'hour', metric: 'orders', compare: 'previous' }, { debounce: 0 }).data;

    // Dummy Pending Orders
    const pendingOrders = [
        { id: 'ORD-291X', customer: 'Budi Santoso', total: rupiah(502000), date: '30 Mar 2026', items: 2 },
        { id: 'ORD-402Y', customer: 'Siti Aminah', total: rupiah(198000), date: '31 Mar 2026', items: 3 },
        { id: 'ORD-519Z', customer: 'Joko Widodo', total: rupiah(749000), date: '31 Mar 2026', items: 1 },
    ];

    return (
        <AdminLayout header="Dashboard Analytics">
            <Head title="Admin Dashboard" />

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {[
                    { label: 'Total Revenue', period: 'Bulan ini', value: month ? rupiah(month.total) : '–', badge: <Delta value={month?.changePct} /> },
                    { label: 'Orders Today', value: todayOrders ? String(todayOrders.total) : '–', badge: <Delta value={todayOrders?.changePct} /> },
                    { label: 'Pending Processing', value: '12', badge: <Delta value={-0.021} goodWhenUp={false} /> },
                    {
                        label: 'Low Stock Items', value: String(lowStock),
                        badge: (
                            <span className={`text-xs font-semibold ${lowStock ? 'text-red-400' : 'text-emerald-400'} bg-dark px-2 py-1 rounded-md`}>
                                {lowStock ? 'Need Action' : 'OK'}
                            </span>
                        ),
                    },
                ].map((stat) => (
                    <div key={stat.label} className="bg-surface border border-border p-6 rounded-3xl shrink-0">
                        <h4 className="text-text-secondary text-sm font-medium mb-3">
                            {stat.label}
                            {stat.period && <span className="text-text-muted font-normal"> · {stat.period}</span>}
                        </h4>
                        <div className="flex items-end justify-between">
                            <span className="text-3xl font-bold text-text-primary tabular-nums">{stat.value}</span>
                            {stat.badge}
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                <SalesOverview />

                {/* Pending Orders Sidebar */}
                <div className="bg-surface border border-border rounded-3xl p-6 lg:p-8">
                    <h3 className="text-lg font-bold text-text-primary mb-6">Unprocessed Orders</h3>

                    <div className="space-y-4">
                        {pendingOrders.map((order, i) => (
                            <div key={i} className="group bg-dark border border-border p-4 rounded-xl hover:border-primary/50 transition-colors">
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <div className="text-secondary text-xs font-mono mb-1">{order.id}</div>
                                        <div className="text-text-primary font-semibold text-sm">{order.customer}</div>
                                    </div>
                                    <span className="bg-amber-400/10 text-amber-400 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider">
                                        Pending
                                    </span>
                                </div>

                                <div className="flex justify-between items-end mt-4 pt-3 border-t border-border/50">
                                    <div className="text-xs text-text-secondary flex gap-2">
                                        <span>{order.date}</span>
                                        <span>•</span>
                                        <span>{order.items} Items</span>
                                    </div>
                                    <div className="text-text-primary font-bold text-sm">
                                        {order.total}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button className="w-full mt-6 py-3 rounded-xl border border-border text-text-secondary text-sm font-semibold hover:bg-dark hover:text-text-primary transition-colors">
                        Selesaikan Pesanan &rarr;
                    </button>
                </div>
            </div>
        </AdminLayout>
    );
}
