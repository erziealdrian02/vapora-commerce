import { useState } from 'react';
import { usePage } from '@inertiajs/react';
import { db, useTable } from '@/mock/db';
import AdminDialog, { DialogActions, inputClass, labelClass, slugify } from '@/Components/AdminDialog';
import CostChange from '@/Components/CostChange';
import { logPriceChange } from '@/lib/ledger';
import { rupiah } from '@/lib/money';

const PRICE_FIELDS = { price: 'Harga jual', original_price: 'Harga coret', cost_price: 'Harga beli' };

/** Price changes of one product, newest first: selling price from edits here, purchase price from restocks. */
function PriceHistory({ product }) {
    const rows = useTable('product_price_histories')
        .filter((h) => h.product_id === product.id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return (
        <div className="sm:col-span-2 rounded-xl border border-border bg-dark/50 p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <span className="text-sm font-medium text-text-primary">Riwayat harga</span>
                <span className="text-xs text-text-muted tabular-nums">
                    Harga beli terakhir: {product.cost_price != null ? <span className="text-text-primary">{rupiah(product.cost_price)}</span> : 'belum ada'} (dari restock)
                </span>
            </div>
            {rows.length === 0 ? (
                <p className="text-xs text-text-muted">Belum ada perubahan harga tercatat.</p>
            ) : (
                <ul className="divide-y divide-border/60 max-h-48 overflow-y-auto text-xs">
                    {rows.map((h) => (
                        <li key={h.id} className="py-1.5 flex flex-wrap justify-between gap-x-3 gap-y-0.5">
                            <span className="text-text-secondary">
                                {new Date(h.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} · {PRICE_FIELDS[h.field] ?? h.field}
                                <span className="text-text-muted"> · {h.source === 'restock' ? `restock ${h.reference_number ?? ''}` : `diubah ${h.staff_name}`}</span>
                            </span>
                            <span className="tabular-nums whitespace-nowrap">
                                <span className="text-text-muted">{h.old_value != null ? rupiah(h.old_value) : '-'}</span> → <span className="text-text-primary">{h.new_value != null ? rupiah(h.new_value) : '-'}</span>{' '}
                                <CostChange now={h.new_value} before={h.old_value} />
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export const PRODUCT_STATUS = {
    active: { label: 'Active', cls: 'bg-emerald-400/10 text-emerald-400' },
    low_stock: { label: 'Low Stock', cls: 'bg-amber-400/10 text-amber-400' },
    out_of_stock: { label: 'Out of Stock', cls: 'bg-red-400/10 text-red-400' },
    draft: { label: 'Draft', cls: 'bg-text-muted/10 text-text-secondary' },
};
const IMAGES = ['/img/product-pod.png', '/img/product-boxmod.png', '/img/product-disposable.png', '/img/product-rda.png'];

const empty = {
    name: '', sku: '', category_id: '', brand_id: '', price: '', original_price: '', stock: '0', qtyIn: '',
    status: 'active', badge: '', image: IMAGES[0], description: '', specs: '', rating: 0, total_reviews: 0,
};
const toForm = (p) => (p?.id
    ? { ...empty, ...p, price: String(p.price), original_price: p.original_price ?? '', stock: String(p.stock), category_id: p.category_id ?? '', brand_id: p.brand_id ?? '', badge: p.badge ?? '', sku: p.sku ?? '', specs: (p.specs ?? []).join('\n') }
    : { ...empty });

/**
 * Add / edit product dialog, shared by Barang and Restock.
 * `product`: null = closed, {} = new, a row = edit. Remount it with a `key` when `product` changes.
 * `restock`: new product inside a restock. The stock field becomes "Jumlah masuk"; the product is saved with
 * stock 0 and onSaved(row, qtyIn) lets the restock record the incoming units (so history shows 0 → n).
 */
export default function ProductFormDialog({ product, onClose, onSaved, restock = false }) {
    const products = useTable('products');
    const categories = useTable('categories');
    const brands = useTable('brands');
    const [form, setForm] = useState(() => (product ? toForm(product) : null));
    const [error, setError] = useState('');
    const staff = usePage().props.auth.user;
    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    // Next free PRD-### as a hint
    const nextSku = `PRD-${String(Math.max(0, ...products.map((p) => Number(/^PRD-(\d+)$/.exec(p.sku ?? '')?.[1] ?? 0))) + 1).padStart(3, '0')}`;

    const save = (e) => {
        e.preventDefault();
        const price = Number(form.price);
        const original = form.original_price === '' ? null : Number(form.original_price);
        const stock = restock ? 0 : Number(form.stock);
        const qtyIn = form.qtyIn === '' ? 0 : Number(form.qtyIn);
        if (!form.name.trim()) return setError('Nama barang wajib diisi');
        if (form.price === '' || !Number.isInteger(price) || price < 0) return setError('Harga harus rupiah bulat, 0 atau lebih');
        if (original !== null && (!Number.isInteger(original) || !(original > price))) return setError('Harga coret harus rupiah bulat dan lebih besar dari harga jual');
        if (!Number.isInteger(stock) || stock < 0) return setError('Stok harus bilangan bulat 0 atau lebih');
        if (restock && (!Number.isInteger(qtyIn) || qtyIn < 0)) return setError('Jumlah masuk harus bilangan bulat 0 atau lebih');
        const sku = form.sku.trim();
        if (sku && products.some((p) => p.sku === sku && p.id !== form.id)) return setError(`SKU ${sku} sudah dipakai`);
        const name = form.name.trim();
        if (!form.id && products.some((p) => p.name.toLowerCase() === name.toLowerCase())) return setError(`Barang "${name}" sudah ada`);

        const row = {
            name, sku: sku || null, slug: slugify(name),
            category_id: form.category_id ? Number(form.category_id) : null,
            brand_id: form.brand_id ? Number(form.brand_id) : null,
            price, original_price: original, stock, status: form.status,
            badge: form.badge.trim() || null, image: form.image, description: form.description,
            specs: form.specs.split('\n').map((s) => s.trim()).filter(Boolean),
            rating: form.rating ?? 0, total_reviews: form.total_reviews ?? 0,
        };
        if (form.id) {
            // Selling price is set only here, so every change is logged for the price history
            ['price', 'original_price'].forEach((field) =>
                logPriceChange({ product: { id: form.id, name }, field, oldValue: product[field], newValue: row[field], source: 'edit' }, staff));
            db.update('products', form.id, row);
            onSaved?.({ ...row, id: form.id }, 0);
        } else {
            onSaved?.(db.insert('products', row), qtyIn);
        }
    };

    return (
        <AdminDialog show={!!form} onClose={onClose} title={form?.id ? 'Edit Barang' : restock ? 'Barang baru untuk restock' : 'Tambah Barang'} wide>
            {form && (
                <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2"><label className={labelClass} htmlFor="p-name">Nama barang</label><input id="p-name" autoFocus className={inputClass} value={form.name} onChange={set('name')} required /></div>
                    <div><label className={labelClass} htmlFor="p-sku">SKU</label><input id="p-sku" className={`${inputClass} font-mono`} value={form.sku} onChange={set('sku')} placeholder={nextSku} /></div>
                    <div><label className={labelClass} htmlFor="p-badge">Badge</label><input id="p-badge" className={inputClass} value={form.badge} onChange={set('badge')} placeholder="New, Sale, Hot" /></div>
                    <div>
                        <label className={labelClass} htmlFor="p-cat">Kategori</label>
                        <select id="p-cat" className={inputClass} value={form.category_id} onChange={set('category_id')}>
                            <option value="">Tanpa kategori</option>
                            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className={labelClass} htmlFor="p-brand">Merek</label>
                        <select id="p-brand" className={inputClass} value={form.brand_id} onChange={set('brand_id')}>
                            <option value="">Tanpa merek</option>
                            {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                    </div>
                    <div><label className={labelClass} htmlFor="p-price">Harga jual (Rp)</label><input id="p-price" type="number" step="1000" min="0" className={inputClass} value={form.price} onChange={set('price')} required /></div>
                    <div><label className={labelClass} htmlFor="p-orig">Harga coret (Rp)</label><input id="p-orig" type="number" step="1000" min="0" className={inputClass} value={form.original_price} onChange={set('original_price')} placeholder="Kosongkan jika tidak diskon" /></div>
                    {form.id && <PriceHistory product={product} />}
                    {restock ? (
                        <div><label className={labelClass} htmlFor="p-qtyin">Jumlah masuk</label><input id="p-qtyin" type="number" step="1" min="0" className={inputClass} value={form.qtyIn} onChange={set('qtyIn')} placeholder="0" /></div>
                    ) : (
                        <div><label className={labelClass} htmlFor="p-stock">Stok</label><input id="p-stock" type="number" step="1" min="0" className={inputClass} value={form.stock} onChange={set('stock')} required /></div>
                    )}
                    <div>
                        <label className={labelClass} htmlFor="p-status">Status</label>
                        <select id="p-status" className={inputClass} value={form.status} onChange={set('status')}>
                            {Object.entries(PRODUCT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}{k === 'draft' ? ' (tidak tampil di toko)' : ''}</option>)}
                        </select>
                    </div>
                    <div className="sm:col-span-2">
                        <label className={labelClass} htmlFor="p-img">Gambar</label>
                        <select id="p-img" className={inputClass} value={form.image} onChange={set('image')}>
                            {IMAGES.map((src) => <option key={src} value={src}>{src}</option>)}
                        </select>
                    </div>
                    <div className="sm:col-span-2"><label className={labelClass} htmlFor="p-desc">Deskripsi</label><textarea id="p-desc" rows={3} className={`${inputClass} h-auto py-2`} value={form.description} onChange={set('description')} /></div>
                    <div className="sm:col-span-2"><label className={labelClass} htmlFor="p-specs">Spesifikasi (satu per baris)</label><textarea id="p-specs" rows={4} className={`${inputClass} h-auto py-2 font-mono`} value={form.specs} onChange={set('specs')} /></div>
                    {restock && (
                        <p className="sm:col-span-2 text-xs text-text-muted">
                            Barang langsung tersimpan dengan stok 0. Jumlah masuk diisikan ke daftar restock dan baru menambah stok saat restock disimpan.
                        </p>
                    )}
                    {error && <p className="sm:col-span-2 text-sm text-red-400" role="alert">{error}</p>}
                    <div className="sm:col-span-2"><DialogActions onCancel={onClose} submitLabel={form.id ? 'Simpan perubahan' : restock ? 'Tambah ke restock' : 'Tambah'} /></div>
                </form>
            )}
        </AdminDialog>
    );
}
