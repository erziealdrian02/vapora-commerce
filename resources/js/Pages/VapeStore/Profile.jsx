import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';
import { rupiah } from '@/lib/money';

export default function Profile({ auth }) {
    // Dummy Data for Orders
    const [orders] = useState([
        {
            id: 'ORD-2026-X9T2',
            date: '2026-03-25',
            status: 'completed', // completed, shipping, processing, unpaid
            total: 749000,
            items: [
                { name: 'Cyber Pulse 220W', qty: 1, img: '/img/product-boxmod.png', price: 749000 }
            ]
        },
        {
            id: 'ORD-2026-K1B7',
            date: '2026-03-29',
            status: 'shipping', 
            total: 198000,
            items: [
                { name: 'Neon Drift 5000', qty: 2, img: '/img/product-disposable.png', price: 99000 }
            ]
        },
        {
            id: 'ORD-2026-M8Q4',
            date: '2026-03-31',
            status: 'unpaid', 
            total: 289000,
            items: [
                { name: 'Nebula X Pro', qty: 1, img: '/img/product-pod.png', price: 289000 }
            ]
        }
    ]);

    const [activeTab, setActiveTab] = useState('all');

    const filteredOrders = activeTab === 'all' 
        ? orders 
        : orders.filter(order => order.status === activeTab);

    const getStatusInfo = (status) => {
        switch(status) {
            case 'unpaid': return { label: 'Menunggu Pembayaran', color: 'text-amber-400 bg-amber-400/10' };
            case 'processing': return { label: 'Sedang Dikemas', color: 'text-blue-400 bg-blue-400/10' };
            case 'shipping': return { label: 'Sedang Dikirim', color: 'text-purple-400 bg-purple-400/10' };
            case 'completed': return { label: 'Selesai', color: 'text-emerald-400 bg-emerald-400/10' };
            default: return { label: 'Unkown', color: 'text-gray-400 bg-gray-400/10' };
        }
    };

    return (
        <VapeStoreLayout>
            <Head title="My Profile" />

            <div className="pt-4 md:pt-28 pb-16 min-h-[80vh]">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    
                    <div className="flex flex-col md:flex-row gap-8">
                        {/* Sidebar Profile Info */}
                        <div className="w-full md:w-1/3 lg:w-1/4">
                            <div className="bg-surface border border-border rounded-3xl p-6 shadow-xl sticky top-28">
                                <div className="flex items-center gap-4 border-b border-border pb-6 mb-6">
                                    <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center text-primary text-xl font-bold">
                                        EU {/* Dummy Initials */}
                                    </div>
                                    <div>
                                        <h3 className="text-text-primary font-bold text-lg">E-Commerce User</h3>
                                        <p className="text-text-secondary text-sm">user@lunarvape.test</p>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Link href="/profile" className="flex items-center justify-between text-text-secondary hover:text-primary transition-colors py-2 text-sm font-medium">
                                        <span>Edit Akun (Settings)</span>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                                    </Link>
                                    <button className="flex items-center justify-between text-red-400 hover:text-red-300 transition-colors py-2 text-sm font-medium w-full text-left">
                                        <span>Logout</span>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Main Content - Order Tracking */}
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold text-text-primary mb-6">Riwayat Pesanan Saya</h1>

                            {/* Tabs */}
                            <div className="flex overflow-x-auto scroll-slider gap-2 mb-6 pb-2 border-b border-border">
                                {[
                                    { id: 'all', label: 'Semua Transaksi' },
                                    { id: 'unpaid', label: 'Belum Dibayar' },
                                    { id: 'processing', label: 'Dikemas' },
                                    { id: 'shipping', label: 'Dikirim' },
                                    { id: 'completed', label: 'Selesai' }
                                ].map((tab) => (
                                    <button 
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                                            activeTab === tab.id 
                                            ? 'bg-primary text-on-primary' 
                                            : 'bg-surface text-text-secondary hover:text-text-primary border border-border'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            {/* Order List */}
                            <div className="space-y-6">
                                {filteredOrders.length === 0 ? (
                                    <div className="bg-surface border border-border rounded-3xl p-12 text-center text-text-secondary">
                                        <svg className="w-16 h-16 mx-auto mb-4 text-border" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                        </svg>
                                        <p>Belum ada pesanan dengan status ini.</p>
                                    </div>
                                ) : (
                                    filteredOrders.map(order => {
                                        const statusObj = getStatusInfo(order.status);
                                        return (
                                            <div key={order.id} className="bg-surface border border-border rounded-3xl p-6 shadow-lg">
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border pb-4 mb-4 gap-4">
                                                    <div>
                                                        <span className="text-text-primary font-mono text-sm uppercase mr-3">{order.id}</span>
                                                        <span className="text-text-secondary text-xs">{new Date(order.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                                    </div>
                                                    <div className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide inline-flex items-center gap-1.5 w-max ${statusObj.color}`}>
                                                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                                                        {statusObj.label}
                                                    </div>
                                                </div>

                                                <div className="space-y-4">
                                                    {order.items.map((item, idx) => (
                                                        <div key={idx} className="flex items-center gap-4">
                                                            <div className="w-16 h-16 bg-dark rounded-xl flex-shrink-0 flex items-center justify-center border border-border overflow-hidden">
                                                                <img src={item.img} alt={item.name} className="h-full object-cover" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <h4 className="text-text-primary text-sm font-semibold">{item.name}</h4>
                                                                <p className="text-text-secondary text-xs mt-1">{item.qty} x {rupiah(item.price)}</p>
                                                            </div>
                                                            <div className="text-right hidden sm:block">
                                                                <p className="text-text-primary font-bold text-sm">{rupiah((item.qty * item.price))}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-t border-border mt-6 pt-4 gap-4">
                                                    <div>
                                                        <p className="text-text-secondary text-xs uppercase tracking-wider">Total Belanja</p>
                                                        <p className="text-text-primary font-bold text-lg">{rupiah(order.total)}</p>
                                                    </div>
                                                    <div className="flex gap-3">
                                                        {order.status === 'unpaid' && (
                                                            <button className="bg-primary text-on-primary text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-primary-hover transition-colors">
                                                                Bayar Sekarang
                                                            </button>
                                                        )}
                                                        {order.status === 'completed' && (
                                                            <button className="border border-border text-text-primary text-sm font-medium px-5 py-2.5 rounded-xl hover:border-primary hover:text-primary transition-colors">
                                                                Beli Lagi
                                                            </button>
                                                        )}
                                                        {order.status === 'shipping' && (
                                                            <button className="border border-border text-text-primary text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-dark transition-colors flex items-center gap-2">
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                                                Lacak
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </VapeStoreLayout>
    );
}
