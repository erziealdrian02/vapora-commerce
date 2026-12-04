import AdminLayout from '@/Layouts/AdminLayout';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { db, useTable } from '@/mock/db';
import { useAlert } from '@/Contexts/AlertContext';
import AdminDialog, { DialogActions, inputClass, labelClass } from '@/Components/AdminDialog';

const MAX_QTY = 100000;
const LOW_STOCK = 10;

// Local calendar date (YYYY-MM-DD), not UTC, so "today" matches the shop's clock
const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const fmtDay = (ymd) => new Date(`${ymd}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fmtTime = (iso) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
const num = (n) => n.toLocaleString('id-ID');

export default function Restock() {
    const products = useTable('products');
    const receipts = useTable('stock_receipts');
    const staff = usePage().props.auth.user;
    const { showAlert } = useAlert();

    // New restock form
    const [query, setQuery] = useState('');
    const [lowOnly, setLowOnly] = useState(false);
    const [qty, setQty] = useState({}); // productId -> input string
    const [date, setDate] = useState(today);
    const [note, setNote] = useState('');
    const [confirming, setConfirming] = useState(false);
    const [error, setError] = useState('');

    // History
    const [dayFilter, setDayFilter] = useState('');
    const [openId, setOpenId] = useState(null);

    const q = query.trim().toLowerCase();
    const visible = products.filter((p) =>
        (!lowOnly || p.stock < LOW_STOCK) &&
        (!q || p.name.toLowerCase().includes(q) || (p.sku ?? '').toLowerCase().includes(q)));

    const parsed = (id) => {
        const v = qty[id];
        return v === undefined || v === '' ? 0 : Number(v);
    };
    const lines = products.filter((p) => parsed(p.id) !== 0).map((p) => ({ product: p, quantity: parsed(p.id) }));
    const invalid = lines.find((l) => !Number.isInteger(l.quantity) || l.quantity < 1 || l.quantity > MAX_QTY);
    const totalUnits = lines.reduce((s, l) => s + l.quantity, 0);

    const setLine = (id, value) => setQty((prev) => ({ ...prev, [id]: value }));
    const bump = (id, delta) => setLine(id, String(Math.max(0, parsed(id) + delta) || ''));
    const clearForm = () => { setQty({}); setNote(''); setError(''); setDate(today()); };

    const review = () => {
        if (!lines.length) return setError('Isi jumlah masuk minimal untuk satu barang');
        if (invalid) return setError(`Jumlah ${invalid.product.name} harus bilangan bulat 1 sampai ${num(MAX_QTY)}`);
        if (!date) return setError('Tanggal masuk wajib diisi');
        if (date > today()) return setError('Tanggal masuk tidak boleh di masa depan');
        setError('');
        setConfirming(true);
    };

    const save = () => {
        const day = date.replaceAll('-', '');
        const seq = receipts.filter((r) => r.received_at === date).length + 1;
        const items = lines.map(({ product: p, quantity }) => ({
            product_id: p.id, product_name: p.name, sku: p.sku ?? null, quantity,
            stock_before: p.stock, stock_after: p.stock + quantity,
        }));
        const receipt = db.insert('stock_receipts', {
            receipt_number: `RST-${day}-${String(seq).padStart(4, '0')}`,
            received_at: date,
            staff_id: staff?.id ?? null,
            staff_name: staff?.name ?? 'Admin',
            note: note.trim() || null,
            total_quantity: totalUnits,
            items,
        });
        items.forEach((i) => {
            const p = products.find((x) => x.id === i.product_id);
            db.update('products', i.product_id, { stock: i.stock_after, ...(p?.status === 'out_of_stock' ? { status: 'active' } : {}) });
        });
        setConfirming(false);
        clearForm();
        setDayFilter('');
        setOpenId(receipt.id);
        showAlert(`${receipt.receipt_number}: ${num(totalUnits)} unit masuk`);
    };

    // History grouped per day, newest first
    const shown = receipts.filter((r) => !dayFilter || r.received_at === dayFilter);
    const days = [...new Set(shown.map((r) => r.received_at))].sort().reverse().map((d) => {
        const list = shown.filter((r) => r.received_at === d).sort((a, b) => b.created_at.localeCompare(a.created_at));
        return {
            day: d,
            list,
            units: list.reduce((s, r) => s + r.total_quantity, 0),
            kinds: new Set(list.flatMap((r) => r.items.map((i) => i.product_id))).size,
        };
    });

    const chip = (active) => `px-3 h-8 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${active ? 'bg-primary/10 border-primary/40 text-primary' : 'bg-dark border-border text-text-secondary hover:text-text-primary'}`;

    return (
        <AdminLayout header="Restock Barang">
            <Head title="Admin - Restock" />

            <div className="grid 2xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-6 items-start">
                {/* New restock */}
                <section className="bg-surface border border-border rounded-2xl overflow-hidden">
                    <div className="p-4 sm:p-5 border-b border-border flex flex-wrap items-center gap-3 justify-between">
                        <div>
                            <h2 className="text-base font-semibold text-text-primary">Restock baru</h2>
                            <p className="text-xs text-text-muted mt-0.5">Isi jumlah yang masuk. Satu barang atau banyak sekaligus, kosongkan yang tidak datang</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama / SKU" aria-label="Cari barang" className={`${inputClass} w-48`} />
                            <button type="button" onClick={() => setLowOnly(!lowOnly)} aria-pressed={lowOnly} className={chip(lowOnly)}>Stok &lt; {LOW_STOCK}</button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-text-muted text-xs border-b border-border">
                                    <th className="text-left font-medium py-2.5 px-4 sm:px-5">Barang</th>
                                    <th className="text-right font-medium py-2.5 px-3">Stok sekarang</th>
                                    <th className="text-center font-medium py-2.5 px-3">Masuk</th>
                                    <th className="text-right font-medium py-2.5 px-4 sm:px-5">Stok baru</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/60">
                                {visible.map((p) => {
                                    const n = parsed(p.id);
                                    const bad = n !== 0 && (!Number.isInteger(n) || n < 1 || n > MAX_QTY);
                                    return (
                                        <tr key={p.id} className={n > 0 && !bad ? 'bg-primary/5' : ''}>
                                            <td className="py-2.5 px-4 sm:px-5">
                                                <div className="text-text-primary font-medium">{p.name}</div>
                                                <div className="text-text-muted text-xs font-mono">{p.sku ?? '-'}</div>
                                            </td>
                                            <td className={`py-2.5 px-3 text-right tabular-nums ${p.stock < LOW_STOCK ? 'text-amber-400' : 'text-text-secondary'}`}>{num(p.stock)}</td>
                                            <td className="py-2.5 px-3">
                                                <div className="flex items-center justify-center gap-1">
                                                    <button type="button" onClick={() => bump(p.id, -1)} aria-label={`Kurangi ${p.name}`} className="w-8 h-8 rounded-lg border border-border text-text-secondary hover:text-text-primary hover:bg-dark transition-colors">−</button>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="1"
                                                        inputMode="numeric"
                                                        value={qty[p.id] ?? ''}
                                                        onChange={(e) => setLine(p.id, e.target.value)}
                                                        placeholder="0"
                                                        aria-label={`Jumlah masuk ${p.name}`}
                                                        aria-invalid={bad}
                                                        className={`w-20 h-8 bg-dark border rounded-lg px-2 text-center text-sm tabular-nums text-text-primary focus:ring-1 focus:ring-primary ${bad ? 'border-red-400' : 'border-border focus:border-primary'}`}
                                                    />
                                                    <button type="button" onClick={() => bump(p.id, 1)} aria-label={`Tambah ${p.name}`} className="w-8 h-8 rounded-lg border border-border text-text-secondary hover:text-text-primary hover:bg-dark transition-colors">+</button>
                                                </div>
                                            </td>
                                            <td className="py-2.5 px-4 sm:px-5 text-right tabular-nums">
                                                {n > 0 && !bad
                                                    ? <span className="text-text-primary font-medium">{num(p.stock + n)} <span className="text-emerald-400 text-xs">+{num(n)}</span></span>
                                                    : <span className="text-text-muted">-</span>}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {visible.length === 0 && (
                                    <tr><td colSpan={4} className="py-10 text-center text-text-secondary">{q || lowOnly ? 'Tidak ada barang yang cocok' : 'Belum ada barang'}</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-4 sm:p-5 border-t border-border bg-dark/40 space-y-4">
                        <div className="grid sm:grid-cols-[10rem_1fr] gap-3">
                            <div>
                                <label htmlFor="rs-date" className={labelClass}>Tanggal masuk</label>
                                <input id="rs-date" type="date" max={today()} value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
                            </div>
                            <div>
                                <label htmlFor="rs-note" className={labelClass}>Catatan (opsional)</label>
                                <input id="rs-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Supplier, no. surat jalan, dll" className={inputClass} />
                            </div>
                        </div>
                        {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-text-secondary tabular-nums">
                                <span className="text-text-primary font-semibold">{lines.length}</span> barang · <span className="text-text-primary font-semibold">{num(totalUnits)}</span> unit
                            </p>
                            <div className="flex gap-2">
                                <button type="button" onClick={clearForm} className="h-10 px-4 rounded-lg bg-raised border border-border text-text-primary text-sm font-medium hover:bg-border transition-colors">Kosongkan</button>
                                <button type="button" onClick={review} className="h-10 px-5 rounded-lg bg-primary text-on-primary text-sm font-medium hover:bg-primary-hover transition-colors">Simpan restock</button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* History */}
                <section className="bg-surface border border-border rounded-2xl p-4 sm:p-5">
                    <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
                        <div>
                            <h2 className="text-base font-semibold text-text-primary">Riwayat restock</h2>
                            <p className="text-xs text-text-muted mt-0.5">Barang masuk per hari</p>
                        </div>
                        <div className="flex items-end gap-2">
                            <div>
                                <label htmlFor="rs-day" className="block text-xs text-text-muted mb-1">Tanggal</label>
                                <input id="rs-day" type="date" value={dayFilter} onChange={(e) => setDayFilter(e.target.value)} className={`${inputClass} w-40`} />
                            </div>
                            {dayFilter && <button type="button" onClick={() => setDayFilter('')} className="h-10 px-3 rounded-lg text-sm text-text-secondary hover:text-text-primary">Semua</button>}
                        </div>
                    </div>

                    <div className="space-y-5">
                        {days.map(({ day, list, units, kinds }) => (
                            <div key={day}>
                                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 mb-2 border-b border-border">
                                    <h3 className="text-sm font-medium text-text-primary capitalize">{fmtDay(day)}</h3>
                                    <p className="text-xs text-text-secondary tabular-nums">
                                        <span className="text-emerald-400 font-semibold text-sm">+{num(units)} unit</span> · {kinds} jenis barang · {list.length} restock
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    {list.map((r) => {
                                        const open = openId === r.id;
                                        return (
                                            <div key={r.id} className={`border rounded-xl bg-dark/50 ${open ? 'border-text-muted/40' : 'border-border'}`}>
                                                <button
                                                    type="button"
                                                    onClick={() => setOpenId(open ? null : r.id)}
                                                    aria-expanded={open}
                                                    aria-controls={`rs-panel-${r.id}`}
                                                    className="w-full text-left px-3.5 py-3 flex items-center gap-3"
                                                >
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-mono text-sm font-semibold text-text-primary whitespace-nowrap">{r.receipt_number}</span>
                                                            <span className="text-xs text-text-muted whitespace-nowrap">{fmtTime(r.created_at)} · {r.staff_name}</span>
                                                        </div>
                                                        {r.note && <p className="text-xs text-text-secondary mt-0.5 truncate">{r.note}</p>}
                                                    </div>
                                                    <div className="text-right shrink-0 tabular-nums">
                                                        <div className="text-sm font-semibold text-emerald-400">+{num(r.total_quantity)}</div>
                                                        <div className="text-xs text-text-muted">{r.items.length} barang</div>
                                                    </div>
                                                    <svg className={`w-4 h-4 text-text-secondary shrink-0 transition-transform ${open ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                                                </button>
                                                {open && (
                                                    <div id={`rs-panel-${r.id}`} className="border-t border-border px-3.5 py-2">
                                                        <table className="w-full text-sm">
                                                            <thead>
                                                                <tr className="text-xs text-text-muted">
                                                                    <th className="text-left font-medium py-1.5">Barang</th>
                                                                    <th className="text-right font-medium py-1.5">Masuk</th>
                                                                    <th className="text-right font-medium py-1.5">Stok</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-border/60">
                                                                {r.items.map((i) => (
                                                                    <tr key={i.product_id}>
                                                                        <td className="py-1.5 text-text-primary">{i.product_name}</td>
                                                                        <td className="py-1.5 text-right text-emerald-400 tabular-nums">+{num(i.quantity)}</td>
                                                                        <td className="py-1.5 text-right text-text-secondary tabular-nums whitespace-nowrap">{num(i.stock_before)} → <span className="text-text-primary">{num(i.stock_after)}</span></td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                        {days.length === 0 && (
                            <p className="py-10 text-center text-sm text-text-secondary">{dayFilter ? `Tidak ada barang masuk pada ${fmtDay(dayFilter)}` : 'Belum ada restock'}</p>
                        )}
                    </div>
                </section>
            </div>

            <AdminDialog show={confirming} onClose={() => setConfirming(false)} title="Simpan restock?">
                <p className="text-sm text-text-secondary mb-3">
                    {fmtDay(date)}{note.trim() ? ` · ${note.trim()}` : ''}
                </p>
                <ul className="bg-dark border border-border rounded-xl divide-y divide-border/60 max-h-64 overflow-y-auto text-sm">
                    {lines.map(({ product: p, quantity }) => (
                        <li key={p.id} className="flex justify-between gap-3 px-3 py-2">
                            <span className="text-text-primary truncate">{p.name}</span>
                            <span className="tabular-nums whitespace-nowrap text-text-secondary">{num(p.stock)} → <span className="text-text-primary">{num(p.stock + quantity)}</span> <span className="text-emerald-400">+{num(quantity)}</span></span>
                        </li>
                    ))}
                </ul>
                <p className="text-sm text-text-primary mt-3 tabular-nums">Total {num(totalUnits)} unit dari {lines.length} barang</p>
                <DialogActions onCancel={() => setConfirming(false)} submitLabel="Simpan" onSubmit={save} />
            </AdminDialog>
        </AdminLayout>
    );
}
