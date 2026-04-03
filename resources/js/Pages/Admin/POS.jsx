import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

export default function POS() {
    const products = [
        { id: 'P01', name: 'Cyber Pulse 220W', price: 129.99, img: '/img/product-boxmod.png', stock: 45 },
        { id: 'P02', name: 'Neon Drift 5000', price: 19.99, img: '/img/product-disposable.png', stock: 120 },
        { id: 'P03', name: 'Nebula X Pro', price: 49.99, img: '/img/product-pod.png', stock: 8 },
        { id: 'P04', name: 'Hologram Juice - Mango', price: 24.00, img: null, stock: 85 },
    ];

    const [cart, setCart] = useState([]);

    const addToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
            }
            return [...prev, { ...product, qty: 1 }];
        });
    };

    const updateQty = (id, delta) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = Math.max(0, item.qty + delta);
                return { ...item, qty: newQty };
            }
            return item;
        }).filter(item => item.qty > 0));
    };

    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const tax = total * 0.11; // 11% Tax assuming PPN
    const grandTotal = total + tax;

    return (
        <AdminLayout header="Point of Sales (Kasir)">
            <Head title="Admin - POS" />

            {/* Layout Split: Left (Products), Right (Receipt) */}
            <div className="flex flex-col xl:flex-row gap-6 h-[calc(100vh-140px)]">
                
                {/* Product Selection */}
                <div className="flex-1 flex flex-col min-w-0 bg-surface border border-border rounded-3xl overflow-hidden">
                    <div className="p-6 border-b border-border shrink-0 bg-dark/50 flex flex-wrap gap-4 items-center justify-between">
                        <div className="relative flex-1 min-w-[200px] max-w-md">
                            <input type="text" placeholder="Scan Barcode / Cari Produk..." className="w-full bg-dark border border-border rounded-xl pl-10 pr-4 py-3 text-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary shadow-inner" />
                            <svg className="w-5 h-5 text-text-secondary absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
                            {['All', 'Box Mod', 'Pod', 'Disposable', 'Liquid'].map(cat => (
                                <button key={cat} className="px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap bg-dark border border-border text-text-secondary hover:text-text-primary hover:border-text-secondary transition-colors">
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {products.map(p => (
                                <button 
                                    key={p.id} 
                                    onClick={() => addToCart(p)}
                                    className="bg-dark border border-border rounded-2xl p-4 flex flex-col items-center text-center group hover:border-primary hover:shadow-lg hover:shadow-primary/10 transition-all"
                                >
                                    <div className="w-20 h-20 bg-surface rounded-xl flex items-center justify-center border border-border mb-3 p-2 group-hover:bg-primary/5 transition-colors">
                                        {p.img ? (
                                            <img src={p.img} alt={p.name} className="h-full object-contain" />
                                        ) : (
                                            <svg className="w-8 h-8 text-border" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                        )}
                                    </div>
                                    <h5 className="text-text-primary text-xs font-semibold line-clamp-2 leading-tight mb-1">{p.name}</h5>
                                    <span className="text-primary font-bold text-sm mt-auto">${p.price.toFixed(2)}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Receipt Sidebar */}
                <div className="xl:w-96 flex flex-col bg-surface border border-border rounded-3xl overflow-hidden shrink-0 shadow-2xl">
                    <div className="p-5 border-b border-border bg-dark/50 flex justify-between items-center shrink-0">
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                            <input type="text" placeholder="Pilih Pelanggan..." className="bg-transparent border-none p-0 text-sm font-semibold text-text-primary placeholder:font-normal focus:ring-0 w-32" />
                        </div>
                        <button className="text-primary bg-primary/10 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-primary/20 transition-colors">
                            + Baru
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-text-secondary">
                                <svg className="w-16 h-16 opacity-50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" /></svg>
                                <p className="text-sm">Belum ada pesanan</p>
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {cart.map(item => (
                                    <div key={item.id} className="p-3 bg-dark/30 hover:bg-dark rounded-xl flex gap-3 group transition-colors">
                                        <div className="w-10 h-10 bg-surface rounded-lg border border-border shrink-0 flex items-center justify-center overflow-hidden">
                                            {item.img ? <img src={item.img} alt={item.name} className="h-full object-contain" /> : <div className="text-border text-[10px]">No Img</div>}
                                        </div>
                                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                                            <div className="flex justify-between items-start mb-1">
                                                <h4 className="text-text-primary text-xs font-semibold leading-tight truncate pr-2">{item.name}</h4>
                                                <button onClick={() => updateQty(item.id, -item.qty)} className="text-text-secondary hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-0.5"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
                                            </div>
                                            <div className="flex justify-between items-end">
                                                <span className="text-primary font-bold text-sm">${item.price.toFixed(2)}</span>
                                                <div className="flex items-center gap-3 bg-surface border border-border rounded-lg px-2 py-0.5">
                                                    <button onClick={() => updateQty(item.id, -1)} className="text-text-secondary hover:text-white pb-0.5">−</button>
                                                    <span className="text-xs font-bold w-4 text-center text-text-primary">{item.qty}</span>
                                                    <button onClick={() => updateQty(item.id, 1)} className="text-text-secondary hover:text-white pb-0.5">+</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="p-5 border-t border-border bg-dark/50 shrink-0">
                        <div className="space-y-2.5 mb-5 text-sm">
                            <div className="flex justify-between text-text-secondary">
                                <span>Subtotal</span>
                                <span className="text-text-primary font-medium">${total.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-text-secondary">
                                <span>PPN (11%)</span>
                                <span className="text-text-primary font-medium">${tax.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center pt-3 border-t border-border/50">
                                <span className="text-text-primary font-semibold">Total</span>
                                <span className="text-2xl font-bold text-white tracking-tight">${grandTotal.toFixed(2)}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button className="flex items-center justify-center gap-2 border border-border bg-surface text-text-primary py-3.5 rounded-xl font-bold hover:border-text-secondary transition-colors text-sm">
                                <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                Tunai
                            </button>
                            <button className="flex items-center justify-center gap-2 bg-primary text-white py-3.5 rounded-xl font-bold hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20 text-sm">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                                Bayar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
