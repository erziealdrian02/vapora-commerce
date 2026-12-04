import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { db, useTable } from '@/mock/db';
import { useAlert } from '@/Contexts/AlertContext';
import AdminDialog, { DialogActions, inputClass, labelClass } from '@/Components/AdminDialog';
import ProductFormDialog from '@/Components/ProductFormDialog';
import { fmtDay, num, today } from '@/lib/format';

const MAX_QTY = 100000;
const LOW_STOCK = 10;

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
    const [newProduct, setNewProduct] = useState(null); // {} while the "Barang baru" dialog is open
    const [justAdded, setJustAdded] = useState(null);

    // New product created from here: show it in the list with its incoming qty pre-filled
    const onProductCreated = (row, qtyIn) => {
        setNewProduct(null);
        setQuery('');
        setLowOnly(false);
        setQty((prev) => ({ ...prev, [row.id]: qtyIn > 0 ? String(qtyIn) : '' }));
        setJustAdded(row.id);
        showAlert(`${row.name} ditambahkan${qtyIn > 0 ? `, ${num(qtyIn)} unit masuk ke daftar restock` : ''}`);
    };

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
        showAlert(`${receipt.receipt_number}: ${num(totalUnits)} unit masuk`);
        router.visit(`/admin/restock/history?open=${receipt.id}`);
    };

    const chip = (active) => `px-3 h-8 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${active ? 'bg-primary/10 border-primary/40 text-primary' : 'bg-dark border-border text-text-secondary hover:text-text-primary'}`;

    return (
        <AdminLayout header="Restock Barang">
            <Head title="Admin - Restock" />

            <section className="bg-surface border border-border rounded-2xl">
                    <div className="p-4 sm:p-5 border-b border-border flex flex-wrap items-center gap-3 justify-between">
                        <div>
                            <h2 className="text-base font-semibold text-text-primary">Restock baru</h2>
                            <p className="text-xs text-text-muted mt-0.5">Isi jumlah yang masuk. Satu barang atau banyak sekaligus, kosongkan yang tidak datang</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="w-52"><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama / SKU" aria-label="Cari barang" className={inputClass} /></div>
                            <button type="button" onClick={() => setLowOnly(!lowOnly)} aria-pressed={lowOnly} className={chip(lowOnly)}>Stok &lt; {LOW_STOCK}</button>
                            <Link href="/admin/restock/history" className="h-10 px-3 inline-flex items-center rounded-lg text-sm text-text-secondary hover:text-text-primary whitespace-nowrap">Riwayat →</Link>
                            <button type="button" onClick={() => setNewProduct({})} className="h-10 px-3 rounded-lg border border-primary/40 bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors whitespace-nowrap">
                                + Barang baru
                            </button>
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
                                        <tr
                                            key={p.id}
                                            ref={p.id === justAdded ? (el) => el?.scrollIntoView({ block: 'nearest' }) : undefined}
                                            className={n > 0 && !bad ? 'bg-primary/5' : ''}
                                        >
                                            <td className="py-2.5 px-4 sm:px-5">
                                                <div className="text-text-primary font-medium">
                                                    {p.name}
                                                    {p.id === justAdded && <span className="ml-2 text-[0.6875rem] font-medium px-1.5 py-0.5 rounded border border-primary/40 text-primary">Baru</span>}
                                                </div>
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

                    <div className="sticky bottom-0 z-10 p-4 sm:p-5 border-t border-border bg-surface/95 backdrop-blur rounded-b-2xl space-y-4">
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

            <ProductFormDialog
                key={newProduct ? 'new' : 'closed'}
                product={newProduct}
                restock
                onClose={() => setNewProduct(null)}
                onSaved={onProductCreated}
            />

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
