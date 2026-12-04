import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

export default function Orders() {
    const [statusFilter, setStatusFilter] = useState('All');

    const orders = [
        { id: 'ORD-2026-X9T2', date: '2026-03-31 10:24', customer: 'Budi Santoso', items: 3, total: 129.99, status: 'Pending', pm: 'BCA Transfer' },
        { id: 'ORD-2026-X9T3', date: '2026-03-31 09:12', customer: 'Sarah Johnson', items: 1, total: 45.00, status: 'Processing', pm: 'Credit Card' },
        { id: 'ORD-2026-X9T4', date: '2026-03-30 16:45', customer: 'Ahmad Maulana', items: 5, total: 240.50, status: 'Shipped', pm: 'Mandiri Transfer' },
        { id: 'ORD-2026-X9T5', date: '2026-03-29 14:20', customer: 'Dina Lestari', items: 2, total: 85.90, status: 'Completed', pm: 'OVO' },
        { id: 'ORD-2026-X9T6', date: '2026-03-28 11:05', customer: 'Agus Pratama', items: 1, total: 15.00, status: 'Cancelled', pm: 'GoPay' },
    ];

    const getStatusStyle = (status) => {
        switch(status) {
            case 'Pending': return 'bg-amber-400/10 text-amber-400 border-amber-400/20';
            case 'Processing': return 'bg-blue-400/10 text-blue-400 border-blue-400/20';
            case 'Shipped': return 'bg-purple-400/10 text-purple-400 border-purple-400/20';
            case 'Completed': return 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20';
            case 'Cancelled': return 'bg-red-400/10 text-red-400 border-red-400/20';
            default: return 'bg-gray-400/10 text-gray-400 border-gray-400/20';
        }
    };

    return (
        <AdminLayout header="Daftar Pesanan">
            <Head title="Admin - Orders" />

            <div className="bg-surface border border-border rounded-3xl p-6 lg:p-8">
                {/* Header & Filters */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div className="flex flex-wrap gap-2">
                        {['All', 'Pending', 'Processing', 'Shipped', 'Completed', 'Cancelled'].map(s => (
                            <button 
                                key={s}
                                onClick={() => setStatusFilter(s)}
                                className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-all ${
                                    statusFilter === s
                                    ? 'bg-primary border-primary text-on-primary shadow-lg'
                                    : 'bg-dark border-border text-text-secondary hover:text-text-primary hover:border-text-secondary'
                                }`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                    
                    <div className="relative w-full md:w-auto">
                        <input type="text" placeholder="Cari Resi / Nama..." className="bg-dark border border-border rounded-xl pl-10 pr-4 py-2 text-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary w-full md:w-64" />
                        <svg className="w-4 h-4 text-text-secondary absolute left-3.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                </div>

                {/* Orders List */}
                <div className="space-y-4">
                    {orders.filter(o => statusFilter === 'All' || o.status === statusFilter).map(order => (
                        <div key={order.id} className="bg-dark/50 border border-border rounded-2xl p-5 hover:border-primary/40 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative group overflow-hidden">
                            
                            {/* Accent line on left */}
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-border group-hover:bg-primary transition-colors"></div>

                            <div className="flex-1 flex flex-col md:flex-row md:items-center gap-4 lg:gap-8">
                                <div className="min-w-[140px]">
                                    <h4 className="text-text-primary font-mono font-semibold text-sm">{order.id}</h4>
                                    <p className="text-text-secondary text-xs mt-1">{order.date}</p>
                                </div>
                                <div className="min-w-[160px]">
                                    <div className="text-text-secondary text-xs mb-0.5 uppercase tracking-wider">Customer</div>
                                    <div className="text-text-primary font-medium text-sm flex items-center gap-2">
                                        <div className="w-6 h-6 bg-primary/20 rounded-md flex items-center justify-center text-[10px] text-primary font-bold">
                                            {order.customer.charAt(0)}
                                        </div>
                                        {order.customer}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-text-secondary text-xs mb-0.5 uppercase tracking-wider">Metode</div>
                                    <div className="text-text-primary text-sm flex items-center gap-1.5">
                                        <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                                        {order.pm}
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-6 justify-between lg:justify-end border-t border-border/50 lg:border-t-0 pt-4 lg:pt-0 shrink-0">
                                <div className="text-right">
                                    <div className="text-text-secondary text-xs">{order.items} items</div>
                                    <div className="text-text-primary font-bold text-lg">${order.total.toFixed(2)}</div>
                                </div>
                                <div className="min-w-[110px] text-right">
                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${getStatusStyle(order.status)} uppercase tracking-wider`}>
                                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                                        {order.status}
                                    </span>
                                </div>
                                <button className="w-10 h-10 rounded-xl bg-surface border border-border flex items-center justify-center text-text-secondary hover:text-primary hover:border-primary transition-colors shrink-0">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
