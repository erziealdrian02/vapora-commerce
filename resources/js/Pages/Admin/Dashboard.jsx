import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { useTable } from '@/mock/db';

export default function Dashboard() {
    const [chartFilter, setChartFilter] = useState('per-bulan'); // per-minggu, per-bulan, per-tahun

    // Dummy revenue (USD) per filter; replace with an orders aggregate once the backend exists
    const chartSets = {
        'per-minggu': [
            { label: 'Sen', value: 3120 }, { label: 'Sel', value: 2840 }, { label: 'Rab', value: 3460 },
            { label: 'Kam', value: 2990 }, { label: 'Jum', value: 4210 }, { label: 'Sab', value: 5380 },
            { label: 'Min', value: 4650 },
        ],
        'per-bulan': [
            { label: 'Jan', value: 18420 }, { label: 'Feb', value: 16980 }, { label: 'Mar', value: 21350 },
            { label: 'Apr', value: 19870 }, { label: 'May', value: 23140 }, { label: 'Jun', value: 24591 },
            { label: 'Jul', value: 22760 }, { label: 'Aug', value: 25230 }, { label: 'Sep', value: 23980 },
            { label: 'Oct', value: 26410 }, { label: 'Nov', value: 27850 }, { label: 'Dec', value: 30120 },
        ],
        'per-tahun': [
            { label: '2022', value: 142300 }, { label: '2023', value: 186900 }, { label: '2024', value: 231450 },
            { label: '2025', value: 268120 }, { label: '2026', value: 280701 },
        ],
    };
    const chartData = chartSets[chartFilter];
    const money = (v) => '$' + v.toLocaleString('en-US');

    // Live from the mock DB, so editing stock in Barang changes this card
    const lowStock = useTable('products').filter((p) => p.stock < 10).length;
    
    // Determine max value for CSS height calc
    const maxVal = Math.max(...chartData.map(d => d.value));

    // Dummy Pending Orders
    const pendingOrders = [
        { id: 'ORD-291X', customer: 'Budi Santoso', total: '$129.99', date: '30 Mar 2026', items: 2 },
        { id: 'ORD-402Y', customer: 'Siti Aminah', total: '$59.98', date: '31 Mar 2026', items: 3 },
        { id: 'ORD-519Z', customer: 'Joko Widodo', total: '$249.50', date: '31 Mar 2026', items: 1 },
    ];

    return (
        <AdminLayout header="Dashboard Analytics">
            <Head title="Admin Dashboard" />

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {[
                    { label: 'Total Revenue', value: '$24,591', inc: '+12.5%', color: 'text-primary' },
                    { label: 'Orders Today', value: '45', inc: '+5.2%', color: 'text-emerald-400' },
                    { label: 'Pending Processing', value: '12', inc: '-2.1%', color: 'text-amber-400' },
                    { label: 'Low Stock Items', value: String(lowStock), inc: lowStock ? 'Need Action' : 'OK', color: lowStock ? 'text-red-400' : 'text-emerald-400' }
                ].map((stat, i) => (
                    <div key={i} className="bg-surface border border-border p-6 rounded-3xl shrink-0">
                        <h4 className="text-text-secondary text-sm font-medium mb-3">{stat.label}</h4>
                        <div className="flex items-end justify-between">
                            <span className="text-3xl font-bold text-text-primary">{stat.value}</span>
                            <span className={`text-xs font-semibold ${stat.color} bg-dark px-2 py-1 rounded-md`}>{stat.inc}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Sales Chart */}
                <div className="lg:col-span-2 bg-surface border border-border rounded-3xl p-6 lg:p-8 flex flex-col">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-lg font-bold text-text-primary">Sales Overview</h3>
                            <p className="text-xs text-text-secondary mt-1">Revenue over time</p>
                        </div>
                        <div className="flex bg-dark p-1 rounded-xl border border-border">
                            {['Per Minggu', 'Per Bulan', 'Per Tahun'].map((filter) => {
                                const slug = filter.toLowerCase().replace(' ', '-');
                                return (
                                    <button 
                                        key={slug}
                                        onClick={() => setChartFilter(slug)}
                                        className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                                            chartFilter === slug 
                                            ? 'bg-primary text-on-primary shadow-sm' 
                                            : 'text-text-secondary hover:text-text-primary'
                                        }`}
                                    >
                                        {filter}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Custom CSS Bar Chart */}
                    <div className="flex items-stretch gap-2 sm:gap-4 h-64 mt-auto">
                        {chartData.map((data, i) => (
                            <div key={data.label} className="flex-1 min-w-0 flex flex-col items-center gap-3 relative group">
                                {/* Tooltip */}
                                <div className="absolute -top-10 whitespace-nowrap tabular-nums opacity-0 group-hover:opacity-100 transition-opacity bg-dark border border-border text-white text-xs py-1 px-3 rounded-md z-10 pointer-events-none">
                                    {money(data.value)}
                                </div>
                                {/* Bar */}
                                <div className="w-full flex-1 bg-dark border border-border rounded-t-lg relative overflow-hidden flex items-end">
                                    <div 
                                        className="w-full bg-primary/80 group-hover:bg-primary transition-[height,background-color] duration-500 rounded-t-sm"
                                        style={{ height: `${(data.value / maxVal) * 100}%` }}
                                    ></div>
                                </div>
                                {/* Label */}
                                <span className="text-xs text-text-secondary font-medium">{data.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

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
