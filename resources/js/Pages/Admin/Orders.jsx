import AdminLayout from '@/Layouts/AdminLayout';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { db, useTable } from '@/mock/db';
import { useAlert } from '@/Contexts/AlertContext';
import { inputClass } from '@/Components/AdminDialog';
import { PAYMENT_METHODS, PrintArea, printReceipt } from '@/Components/PosReceipt';
import { rupiah as money } from '@/lib/money';
import { postOrderPayment } from '@/lib/ledger';

const STATUS = {
    pending: { label: 'Pending', cls: 'bg-amber-400/10 text-amber-400 border-amber-400/20' },
    processing: { label: 'Processing', cls: 'bg-blue-400/10 text-blue-400 border-blue-400/20' },
    shipped: { label: 'Shipped', cls: 'bg-primary/10 text-primary border-primary/20' },
    completed: { label: 'Completed', cls: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20' },
    cancelled: { label: 'Cancelled', cls: 'bg-red-400/10 text-red-400 border-red-400/20' },
};
const PAYMENT_STATUS = { unpaid: 'Belum bayar', paid: 'Lunas', refunded: 'Refund' };

const fmtDate = (iso) => (iso ? new Date(iso).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-');
const customerOf = (o) => o.customer_name ?? o.shipping_name ?? 'Pelanggan umum';
const itemCount = (o) => o.items.reduce((s, i) => s + i.quantity, 0);

export default function Orders() {
    const orders = useTable('orders');
    const { showAlert } = useAlert();
    // ?status=pending (the dashboard's "Lihat semua" link) opens with that filter
    const [statusFilter, setStatusFilter] = useState(() => {
        const s = new URLSearchParams(window.location.search).get('status');
        return STATUS[s] ? s : 'all';
    });
    const [sourceFilter, setSourceFilter] = useState('all');
    const [query, setQuery] = useState('');
    // ?open=<id> (link from Buku Besar) opens that order
    const [openId, setOpenId] = useState(() => Number(new URLSearchParams(window.location.search).get('open')) || null);
    const staff = usePage().props.auth.user;
    const [printOrder, setPrintOrder] = useState(null);

    const q = query.trim().toLowerCase();
    const rows = [...orders]
        .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
        .filter((o) => statusFilter === 'all' || o.status === statusFilter)
        .filter((o) => sourceFilter === 'all' || o.source === sourceFilter)
        .filter((o) => !q || o.order_number.toLowerCase().includes(q) || customerOf(o).toLowerCase().includes(q));

    const countBy = (s) => orders.filter((o) => (sourceFilter === 'all' || o.source === sourceFilter) && (s === 'all' || o.status === s)).length;

    const setStatus = (o, status) => {
        db.update('orders', o.id, { status });
        showAlert(`${o.order_number}: status jadi ${STATUS[status].label}`);
    };
    const setPayment = (o, payment_status) => {
        const paid = payment_status === 'paid';
        db.update('orders', o.id, { payment_status, paid_at: paid ? (o.paid_at ?? new Date().toISOString()) : o.paid_at, paid_amount: paid ? (o.paid_amount ?? o.grand_total) : o.paid_amount });
        // Buku besar: lunas = money in, refund or back to unpaid = money out of the same account
        const posted = postOrderPayment({ ...o, payment_status }, o.payment_status, payment_status, staff);
        if (posted === false) {
            showAlert(`${o.order_number}: pembayaran ${PAYMENT_STATUS[payment_status].toLowerCase()}, tapi tidak tercatat di buku besar (belum ada rekening untuk ${PAYMENT_METHODS[o.payment_method] ?? o.payment_method})`, 'error');
        } else {
            showAlert(`${o.order_number}: pembayaran ${PAYMENT_STATUS[payment_status].toLowerCase()}${posted ? ' · tercatat di buku besar' : ''}`);
        }
    };

    // Render the receipt into <body> synchronously, so it can be measured, then open the print dialog
    const print = (o) => {
        flushSync(() => setPrintOrder(o));
        printReceipt();
    };

    const chip = (active) => `px-3 h-8 text-xs font-medium whitespace-nowrap rounded-lg border transition-colors ${active ? 'bg-primary border-primary text-on-primary' : 'bg-dark border-border text-text-secondary hover:text-text-primary hover:border-text-secondary'}`;

    return (
        <AdminLayout header="Daftar Pesanan">
            <Head title="Admin - Orders" />

            <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6">
                <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-3 mb-3">
                    <div className="flex flex-wrap gap-1.5">
                        {['all', ...Object.keys(STATUS)].map((s) => (
                            <button key={s} onClick={() => setStatusFilter(s)} className={chip(statusFilter === s)}>
                                {s === 'all' ? 'All' : STATUS[s].label} <span className="opacity-70 tabular-nums ml-1">{countBy(s)}</span>
                            </button>
                        ))}
                    </div>
                    <div className="relative w-full xl:w-auto shrink-0">
                        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari no. pesanan / nama" aria-label="Cari pesanan" className="bg-dark border border-border rounded-xl pl-10 pr-4 py-2 text-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary w-full xl:w-60" />
                        <svg className="w-4 h-4 text-text-secondary absolute left-3.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-5 text-xs">
                    {[['all', 'Semua sumber'], ['online', 'Online'], ['pos', 'POS / Kasir']].map(([k, label]) => (
                        <button key={k} onClick={() => setSourceFilter(k)} className={`px-3 h-8 rounded-lg border transition-colors ${sourceFilter === k ? 'border-text-muted text-text-primary bg-raised' : 'border-border text-text-secondary hover:text-text-primary'}`}>{label}</button>
                    ))}
                </div>

                <div className="space-y-3">
                    {rows.map((o) => {
                        const open = openId === o.id;
                        const panelId = `order-panel-${o.id}`;
                        return (
                            <div key={o.id} className={`bg-dark/50 border rounded-2xl overflow-hidden transition-colors ${open ? 'border-text-muted/40' : 'border-border hover:border-primary/40'}`}>
                                {/* Accordion header */}
                                <button
                                    onClick={() => setOpenId(open ? null : o.id)}
                                    aria-expanded={open}
                                    aria-controls={panelId}
                                    className="w-full text-left p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:gap-5"
                                >
                                    <div className="flex-1 grid grid-cols-2 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.9fr)] items-center gap-x-5 gap-y-3 min-w-0">
                                        <div className="col-span-2 md:col-span-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-text-primary font-mono font-semibold text-sm whitespace-nowrap">{o.order_number}</span>
                                                <span className="text-[0.6875rem] px-1.5 py-0.5 rounded border border-border text-text-muted shrink-0">{o.source === 'pos' ? 'POS' : 'Online'}</span>
                                            </div>
                                            <p className="text-text-secondary text-xs mt-1">{fmtDate(o.created_at)}</p>
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-text-muted text-xs mb-0.5">Customer</div>
                                            <div className="text-text-primary font-medium text-sm truncate">{customerOf(o)}</div>
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-text-muted text-xs mb-0.5">Metode</div>
                                            <div className="text-text-primary text-sm truncate">{PAYMENT_METHODS[o.payment_method] ?? o.payment_method}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 justify-between lg:justify-end shrink-0">
                                        <div className="text-right lg:w-36">
                                            <div className="text-text-secondary text-xs tabular-nums whitespace-nowrap">{itemCount(o)} item · {PAYMENT_STATUS[o.payment_status]}</div>
                                            <div className="text-text-primary font-semibold text-base tabular-nums whitespace-nowrap">{money(o.grand_total)}</div>
                                        </div>
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border min-w-[104px] justify-center whitespace-nowrap ${STATUS[o.status]?.cls}`}>
                                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                            {STATUS[o.status]?.label ?? o.status}
                                        </span>
                                        <svg className={`w-5 h-5 text-text-secondary shrink-0 transition-transform duration-200 ${open ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                                    </div>
                                </button>

                                {/* Accordion panel */}
                                {open && (
                                    <div id={panelId} className="border-t border-border p-4 grid lg:grid-cols-[1.4fr_1fr] gap-6">
                                        <div>
                                            <h4 className="text-sm font-medium text-text-secondary mb-3">Item</h4>
                                            <ul className="divide-y divide-border/60">
                                                {o.items.map((it, idx) => (
                                                    <li key={idx} className="py-3 flex items-center gap-3">
                                                        <img src={it.product_image} alt="" className="w-10 h-10 rounded-lg border border-border object-cover bg-surface shrink-0" />
                                                        <div className="flex-1 min-w-0">
                                                            <div className="text-sm text-text-primary truncate">{it.product_name}</div>
                                                            <div className="text-xs text-text-muted tabular-nums">{it.quantity} × {money(it.price)}</div>
                                                        </div>
                                                        <div className="text-sm text-text-primary tabular-nums">{money(it.total)}</div>
                                                    </li>
                                                ))}
                                            </ul>
                                            <dl className="mt-3 pt-3 border-t border-border space-y-1.5 text-sm tabular-nums">
                                                <Line label="Subtotal" value={money(o.subtotal)} />
                                                {o.shipping_cost > 0 && <Line label="Ongkir" value={money(o.shipping_cost)} />}
                                                {o.tax_amount > 0 && <Line label="PPN 11%" value={money(o.tax_amount)} />}
                                                {o.discount_amount > 0 && <Line label={`Diskon${o.coupon_code ? ` (${o.coupon_code})` : ''}`} value={`-${money(o.discount_amount)}`} />}
                                                <div className="flex justify-between pt-2 text-base"><dt className="text-text-primary font-medium">Total</dt><dd className="text-text-primary font-semibold">{money(o.grand_total)}</dd></div>
                                            </dl>
                                        </div>

                                        <div className="space-y-5">
                                            <section>
                                                <h4 className="text-sm font-medium text-text-secondary mb-2">Pembayaran</h4>
                                                <dl className="space-y-1.5 text-sm">
                                                    <Line label="Metode" value={PAYMENT_METHODS[o.payment_method] ?? o.payment_method} />
                                                    <Line label="Status" value={PAYMENT_STATUS[o.payment_status]} />
                                                    <Line label="Dibayar" value={fmtDate(o.paid_at)} />
                                                    {o.payment_method === 'cash' && o.paid_amount != null && <Line label="Diterima / kembali" value={`${money(o.paid_amount)} / ${money(o.change_amount)}`} />}
                                                    {o.payment_reference && <Line label="Referensi" value={<span className="font-mono">{o.payment_reference}</span>} />}
                                                </dl>
                                            </section>

                                            <section>
                                                <h4 className="text-sm font-medium text-text-secondary mb-2">{o.source === 'pos' ? 'Transaksi kasir' : 'Pengiriman'}</h4>
                                                <dl className="space-y-1.5 text-sm">
                                                    {o.source === 'pos' ? (
                                                        <>
                                                            <Line label="Kasir" value={o.staff_name ?? '-'} />
                                                            <Line label="Pelanggan" value={customerOf(o)} />
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Line label="Nama" value={o.shipping_name ?? '-'} />
                                                            <Line label="Telepon" value={o.shipping_phone ?? '-'} />
                                                            <div><dt className="text-text-muted">Alamat</dt><dd className="text-text-primary mt-0.5">{o.shipping_address ?? '-'}</dd></div>
                                                        </>
                                                    )}
                                                </dl>
                                            </section>

                                            <section className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <label htmlFor={`st-${o.id}`} className="block text-xs text-text-muted mb-1">Status pesanan</label>
                                                    <select id={`st-${o.id}`} className={inputClass} value={o.status} onChange={(e) => setStatus(o, e.target.value)}>
                                                        {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label htmlFor={`ps-${o.id}`} className="block text-xs text-text-muted mb-1">Status bayar</label>
                                                    <select id={`ps-${o.id}`} className={inputClass} value={o.payment_status} onChange={(e) => setPayment(o, e.target.value)}>
                                                        {Object.entries(PAYMENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                                    </select>
                                                </div>
                                            </section>

                                            <button
                                                onClick={() => print(o)}
                                                disabled={o.payment_status !== 'paid'}
                                                title={o.payment_status !== 'paid' ? 'Struk hanya untuk pesanan yang sudah lunas' : undefined}
                                                className="w-full h-10 rounded-lg bg-raised border border-border text-text-primary text-sm font-medium hover:bg-border transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                                                Cetak struk
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    {rows.length === 0 && <p className="py-12 text-center text-sm text-text-secondary">{q ? 'Tidak ada pesanan yang cocok' : 'Belum ada pesanan'}</p>}
                </div>
            </div>

            <PrintArea order={printOrder} paper={(() => { try { return Number(localStorage.getItem('pos_paper')) || 80; } catch { return 80; } })()} />
        </AdminLayout>
    );
}

function Line({ label, value }) {
    return (
        <div className="flex justify-between gap-4">
            <dt className="text-text-muted">{label}</dt>
            <dd className="text-text-primary text-right">{value}</dd>
        </div>
    );
}
