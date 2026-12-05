import AdminLayout from '@/Layouts/AdminLayout';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { db, useTable } from '@/mock/db';
import { useAlert } from '@/Contexts/AlertContext';
import AdminDialog, { inputClass, labelClass } from '@/Components/AdminDialog';
import PosReceipt, { PAYMENT_METHODS, PrintArea, printReceipt } from '@/Components/PosReceipt';
import { rupiah, toRupiah } from '@/lib/money';
import { postOrderPayment } from '@/lib/ledger';

const TAX_RATE = 0.11; // PPN
// All money is whole rupiah, so integer math never drifts

function readPaper() {
    try { return Number(localStorage.getItem('pos_paper')) || 80; } catch { return 80; }
}

export default function POS() {
    const products = useTable('products');
    const categories = useTable('categories');
    const users = useTable('users');
    const orders = useTable('orders');
    const staff = usePage().props.auth.user;
    const { showAlert } = useAlert();

    const [query, setQuery] = useState('');
    const [category, setCategory] = useState(null);
    const [cart, setCart] = useState([]);
    const [customer, setCustomer] = useState('');

    // Checkout dialog: null = closed, { step: 'pay' | 'done', ... }
    const [checkout, setCheckout] = useState(null);
    const [paper, setPaper] = useState(readPaper);

    const sellable = products.filter((p) => p.status !== 'draft' && p.stock > 0);
    const usedCategories = categories.filter((c) => sellable.some((p) => p.category_id === c.id));
    const q = query.trim().toLowerCase();
    const visible = sellable.filter((p) =>
        (!category || p.category_id === category) &&
        (!q || p.name.toLowerCase().includes(q) || (p.sku ?? '').toLowerCase() === q));

    const stockOf = (id) => products.find((p) => p.id === id)?.stock ?? 0;

    const addToCart = (p) => {
        const inCart = cart.find((i) => i.id === p.id)?.qty ?? 0;
        if (inCart >= p.stock) return showAlert(`Stok ${p.name} tinggal ${p.stock}`, 'error');
        setCart((prev) => inCart
            ? prev.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i))
            : [...prev, { id: p.id, name: p.name, price: Number(p.price), image: p.image, qty: 1 }]);
    };

    const updateQty = (id, delta) => {
        if (delta > 0 && (cart.find((i) => i.id === id)?.qty ?? 0) >= stockOf(id)) return showAlert('Stok tidak cukup', 'error');
        setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0));
    };

    // Barcode scanners type the SKU then press Enter
    const onSearchEnter = (e) => {
        if (e.key !== 'Enter') return;
        const hit = sellable.find((p) => (p.sku ?? '').toLowerCase() === q) ?? (visible.length === 1 ? visible[0] : null);
        if (hit) { addToCart(hit); setQuery(''); }
    };

    const subtotal = cart.reduce((s, i) => s + toRupiah(i.price) * i.qty, 0);
    const tax = Math.round(subtotal * TAX_RATE);
    const total = subtotal + tax;

    const openCheckout = (method) => {
        if (!cart.length) return showAlert('Keranjang masih kosong', 'error');
        setCheckout({ step: 'pay', method, received: '', reference: '', error: '' });
    };

    const confirmPayment = () => {
        const { method, received, reference } = checkout;
        const paid = method === 'cash' ? toRupiah(received || 0) : total;
        if (method === 'cash' && paid < total) return setCheckout({ ...checkout, error: `Uang diterima kurang ${rupiah(total - paid)}` });
        const short = cart.find((i) => i.qty > stockOf(i.id));
        if (short) return setCheckout({ ...checkout, error: `Stok ${short.name} tidak cukup (sisa ${stockOf(short.id)})` });

        const now = new Date();
        const day = now.toISOString().slice(0, 10).replaceAll('-', '');
        const seq = orders.filter((o) => o.order_number.startsWith(`POS-${day}`)).length + 1;
        const match = users.find((u) => u.name.toLowerCase() === customer.trim().toLowerCase());

        const order = db.insert('orders', {
            order_number: `POS-${day}-${String(seq).padStart(4, '0')}`,
            source: 'pos',
            user_id: match?.id ?? null,
            customer_name: customer.trim() || null,
            staff_id: staff?.id ?? null,
            staff_name: staff?.name ?? 'Kasir',
            items: cart.map((i) => ({ product_id: i.id, product_name: i.name, product_image: i.image, price: i.price, quantity: i.qty, total: toRupiah(i.price) * i.qty })),
            subtotal,
            shipping_cost: 0,
            tax_amount: tax,
            discount_amount: 0,
            grand_total: total,
            payment_method: method,
            payment_status: 'paid',
            paid_amount: paid,
            change_amount: paid - total,
            payment_reference: reference.trim() || null,
            paid_at: now.toISOString(),
            status: 'completed',
        });
        // Buku besar: the money lands in the account that takes this payment method
        if (postOrderPayment(order, 'unpaid', 'paid', staff) === false) {
            showAlert(`Tidak ada rekening aktif untuk pembayaran ${PAYMENT_METHODS[method] ?? method}. Penjualan ini tidak tercatat di buku besar`, 'error');
        }

        cart.forEach((i) => {
            const stock = stockOf(i.id) - i.qty;
            db.update('products', i.id, { stock, ...(stock === 0 ? { status: 'out_of_stock' } : {}) });
        });

        setCheckout({ step: 'done', order });
    };

    const newTransaction = () => {
        setCheckout(null);
        setCart([]);
        setCustomer('');
    };

    const changePaper = (mm) => {
        setPaper(mm);
        try { localStorage.setItem('pos_paper', String(mm)); } catch {}
    };

    const chip = (active) => `px-3 h-8 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${active ? 'bg-primary/10 border-primary/40 text-primary' : 'bg-dark border-border text-text-secondary hover:text-text-primary hover:border-text-secondary'}`;

    return (
        <AdminLayout header="Point of Sales (Kasir)">
            <Head title="Admin - POS" />

            <div className="flex flex-col xl:flex-row gap-4 2xl:gap-6 xl:h-[calc(100vh-7rem)] 2xl:h-[calc(100vh-8rem)]">
                {/* Product Selection */}
                <div className="flex-1 flex flex-col min-w-0 bg-surface border border-border rounded-3xl overflow-hidden">
                    <div className="p-4 border-b border-border shrink-0 bg-dark/50 flex flex-col gap-3">
                        <div className="relative w-full max-w-md">
                            <input
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={onSearchEnter}
                                autoFocus
                                placeholder="Scan barcode / cari produk"
                                aria-label="Cari produk atau scan SKU"
                                className="w-full bg-dark border border-border rounded-xl pl-10 pr-4 py-3 text-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary"
                            />
                            <svg className="w-5 h-5 text-text-secondary absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            <button onClick={() => setCategory(null)} className={chip(!category)}>All</button>
                            {usedCategories.map((c) => (
                                <button key={c.id} onClick={() => setCategory(c.id)} className={chip(category === c.id)}>{c.name}</button>
                            ))}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {visible.map((p) => (
                                <button
                                    key={p.id}
                                    onClick={() => addToCart(p)}
                                    className="bg-dark border border-border rounded-2xl p-4 flex flex-col items-center text-center hover:border-primary transition-colors"
                                >
                                    <div className="w-20 h-20 bg-surface rounded-xl flex items-center justify-center border border-border mb-3 overflow-hidden">
                                        <img src={p.image} alt="" className="h-full object-cover" />
                                    </div>
                                    <h5 className="text-text-primary text-xs font-semibold line-clamp-2 leading-tight mb-1">{p.name}</h5>
                                    <span className="text-primary font-bold text-sm mt-auto tabular-nums">{rupiah(p.price)}</span>
                                    <span className={`text-[0.6875rem] mt-1 tabular-nums ${p.stock < 10 ? 'text-amber-400' : 'text-text-muted'}`}>Stok {p.stock}</span>
                                </button>
                            ))}
                            {visible.length === 0 && <p className="col-span-full py-12 text-center text-sm text-text-secondary">Tidak ada produk yang bisa dijual</p>}
                        </div>
                    </div>
                </div>

                {/* Cart */}
                <div className="xl:w-80 2xl:w-96 flex flex-col bg-surface border border-border rounded-3xl overflow-hidden shrink-0">
                    <div className="p-5 border-b border-border bg-dark/50 flex items-center gap-2 shrink-0">
                        <svg className="w-5 h-5 text-text-secondary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        <input
                            list="pos-customers"
                            value={customer}
                            onChange={(e) => setCustomer(e.target.value)}
                            placeholder="Pelanggan (opsional)"
                            aria-label="Nama pelanggan"
                            className="flex-1 bg-transparent border-none p-0 text-sm font-semibold text-text-primary placeholder:font-normal placeholder:text-text-muted focus:ring-0"
                        />
                        <datalist id="pos-customers">
                            {users.filter((u) => u.role === 'customer').map((u) => <option key={u.id} value={u.name} />)}
                        </datalist>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2 min-h-[200px]">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-text-secondary py-12">
                                <svg className="w-16 h-16 opacity-50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" /></svg>
                                <p className="text-sm">Belum ada pesanan</p>
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {cart.map((item) => (
                                    <div key={item.id} className="p-3 bg-dark/30 hover:bg-dark rounded-xl flex gap-3 transition-colors">
                                        <div className="w-10 h-10 bg-surface rounded-lg border border-border shrink-0 overflow-hidden">
                                            <img src={item.image} alt="" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                                            <div className="flex justify-between items-start mb-1">
                                                <h4 className="text-text-primary text-xs font-semibold leading-tight truncate pr-2">{item.name}</h4>
                                                <button onClick={() => updateQty(item.id, -item.qty)} aria-label={`Hapus ${item.name}`} className="text-text-secondary hover:text-red-400 transition-colors p-0.5"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
                                            </div>
                                            <div className="flex justify-between items-end">
                                                <span className="text-text-primary font-semibold text-sm tabular-nums">{rupiah(toRupiah(item.price) * item.qty)}</span>
                                                <div className="flex items-center gap-3 bg-surface border border-border rounded-lg px-2 py-0.5">
                                                    <button onClick={() => updateQty(item.id, -1)} aria-label="Kurangi" className="text-text-secondary hover:text-text-primary pb-0.5">−</button>
                                                    <span className="text-xs font-bold w-4 text-center text-text-primary tabular-nums">{item.qty}</span>
                                                    <button onClick={() => updateQty(item.id, 1)} aria-label="Tambah" className="text-text-secondary hover:text-text-primary pb-0.5">+</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="p-5 border-t border-border bg-dark/50 shrink-0">
                        <Totals subtotal={subtotal} tax={tax} total={total} />
                        <div className="grid grid-cols-2 gap-3 mt-5">
                            <button onClick={() => openCheckout('cash')} className="flex items-center justify-center gap-2 border border-border bg-surface text-text-primary py-3.5 rounded-xl font-bold hover:border-text-secondary transition-colors text-sm">
                                <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                Tunai
                            </button>
                            <button onClick={() => openCheckout('card')} className="flex items-center justify-center gap-2 bg-primary text-on-primary py-3.5 rounded-xl font-bold hover:bg-primary-hover transition-colors text-sm">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                                Bayar
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Checkout: summary + payment, then receipt */}
            <AdminDialog
                show={!!checkout}
                onClose={checkout?.step === 'done' ? newTransaction : () => setCheckout(null)}
                title={checkout?.step === 'done' ? 'Pembayaran berhasil' : 'Pembayaran'}
                wide
            >
                {checkout?.step === 'pay' && (
                    <PayStep
                        checkout={checkout}
                        setCheckout={setCheckout}
                        cart={cart}
                        customer={customer}
                        subtotal={subtotal}
                        tax={tax}
                        total={total}
                        onCancel={() => setCheckout(null)}
                        onConfirm={confirmPayment}
                    />
                )}
                {checkout?.step === 'done' && (
                    <div className="grid sm:grid-cols-[1fr_auto] gap-6 items-start">
                        <div className="space-y-4 text-sm">
                            <div>
                                <p className="text-text-muted">Nomor transaksi</p>
                                <p className="text-text-primary font-mono">{checkout.order.order_number}</p>
                            </div>
                            <div>
                                <p className="text-text-muted">Total dibayar</p>
                                <p className="text-text-primary text-2xl font-semibold tabular-nums">{rupiah(toRupiah(checkout.order.grand_total))}</p>
                            </div>
                            {checkout.order.payment_method === 'cash' && (
                                <div>
                                    <p className="text-text-muted">Kembalian</p>
                                    <p className="text-primary text-2xl font-semibold tabular-nums">{rupiah(toRupiah(checkout.order.change_amount))}</p>
                                </div>
                            )}
                            <div>
                                <p className="text-text-muted mb-2">Ukuran kertas</p>
                                <div className="flex gap-2">
                                    {[58, 80].map((mm) => (
                                        <button key={mm} onClick={() => changePaper(mm)} className={chip(paper === mm)}>{mm} mm</button>
                                    ))}
                                </div>
                            </div>
                            <div className="flex flex-col gap-3 pt-2">
                                <button onClick={printReceipt} className="h-11 rounded-lg bg-primary text-on-primary font-medium hover:bg-primary-hover transition-colors flex items-center justify-center gap-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                                    Cetak Struk
                                </button>
                                <button onClick={newTransaction} className="h-11 rounded-lg bg-raised border border-border text-text-primary font-medium hover:bg-border transition-colors">
                                    Transaksi Baru
                                </button>
                            </div>
                        </div>
                        <div className="rounded-lg overflow-hidden border border-border max-h-[60vh] overflow-y-auto">
                            <PosReceipt order={checkout.order} paper={paper} />
                        </div>
                    </div>
                )}
            </AdminDialog>

            <PrintArea order={checkout?.step === 'done' ? checkout.order : null} paper={paper} />
        </AdminLayout>
    );
}

function Totals({ subtotal, tax, total }) {
    return (
        <div className="space-y-2.5 text-sm tabular-nums">
            <div className="flex justify-between text-text-secondary"><span>Subtotal</span><span className="text-text-primary font-medium">{rupiah(subtotal)}</span></div>
            <div className="flex justify-between text-text-secondary"><span>PPN (11%)</span><span className="text-text-primary font-medium">{rupiah(tax)}</span></div>
            <div className="flex justify-between items-center pt-3 border-t border-border/50">
                <span className="text-text-primary font-semibold">Total</span>
                <span className="text-2xl font-bold text-text-primary">{rupiah(total)}</span>
            </div>
        </div>
    );
}

function PayStep({ checkout, setCheckout, cart, customer, subtotal, tax, total, onCancel, onConfirm }) {
    const set = (patch) => setCheckout({ ...checkout, ...patch, error: '' });
    const isCash = checkout.method === 'cash';
    const received = toRupiah(checkout.received || 0);
    // Quick cash buttons: exact amount plus the next round bills above the total
    const quick = [...new Set([total, ...[10000, 20000, 50000, 100000].map((b) => Math.ceil(total / b) * b)])].filter((v) => v >= total).slice(0, 4);

    return (
        <form onSubmit={(e) => { e.preventDefault(); onConfirm(); }} className="grid sm:grid-cols-2 gap-6">
            {/* Summary */}
            <div>
                <p className={labelClass}>Ringkasan{customer.trim() ? ` · ${customer.trim()}` : ''}</p>
                <div className="bg-dark border border-border rounded-xl p-4">
                    <ul className="space-y-2 text-sm mb-4 max-h-56 overflow-y-auto">
                        {cart.map((i) => (
                            <li key={i.id} className="flex justify-between gap-3">
                                <span className="text-text-secondary min-w-0 truncate">{i.qty} × {i.name}</span>
                                <span className="text-text-primary tabular-nums">{rupiah(toRupiah(i.price) * i.qty)}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="border-t border-border pt-4"><Totals subtotal={subtotal} tax={tax} total={total} /></div>
                </div>
            </div>

            {/* Payment */}
            <div className="flex flex-col">
                <p className={labelClass}>Metode pembayaran</p>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Metode pembayaran">
                    {Object.entries(PAYMENT_METHODS).map(([key, label]) => (
                        <button
                            type="button"
                            key={key}
                            role="radio"
                            aria-checked={checkout.method === key}
                            onClick={() => set({ method: key })}
                            className={`h-11 rounded-lg border text-sm font-medium transition-colors ${checkout.method === key ? 'bg-primary/10 border-primary/50 text-primary' : 'bg-dark border-border text-text-secondary hover:text-text-primary'}`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {isCash ? (
                    <div className="mt-5">
                        <label className={labelClass} htmlFor="pos-received">Uang diterima (Rp)</label>
                        <input id="pos-received" type="number" step="1000" min="0" autoFocus className={`${inputClass} h-12 text-lg tabular-nums`} value={checkout.received} onChange={(e) => set({ received: e.target.value })} />
                        <div className="flex flex-wrap gap-2 mt-2">
                            {quick.map((v) => (
                                <button type="button" key={v} onClick={() => set({ received: String(v) })} className="h-8 px-3 rounded-lg bg-raised border border-border text-xs text-text-primary hover:bg-border transition-colors tabular-nums">
                                    {v === total ? 'Uang pas' : rupiah(v)}
                                </button>
                            ))}
                        </div>
                        <div className="flex justify-between mt-4 text-sm">
                            <span className="text-text-secondary">Kembalian</span>
                            <span className={`text-lg font-semibold tabular-nums ${received >= total ? 'text-primary' : 'text-text-muted'}`}>{received >= total ? rupiah(received - total) : '-'}</span>
                        </div>
                    </div>
                ) : (
                    <div className="mt-5">
                        <label className={labelClass} htmlFor="pos-ref">No. referensi (opsional)</label>
                        <input id="pos-ref" className={`${inputClass} font-mono`} value={checkout.reference} onChange={(e) => set({ reference: e.target.value })} placeholder="Approval code / ID transaksi" />
                    </div>
                )}

                {checkout.error && <p className="text-sm text-red-400 mt-4" role="alert">{checkout.error}</p>}

                <div className="flex justify-end gap-3 mt-auto pt-6">
                    <button type="button" onClick={onCancel} className="h-11 px-4 rounded-lg bg-raised border border-border text-text-primary text-sm font-medium hover:bg-border transition-colors">Batal</button>
                    <button type="submit" className="h-11 px-5 rounded-lg bg-primary text-on-primary text-sm font-medium hover:bg-primary-hover transition-colors tabular-nums">Konfirmasi {rupiah(total)}</button>
                </div>
            </div>
        </form>
    );
}
