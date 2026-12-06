import { useState } from 'react';
import { usePage } from '@inertiajs/react';
import { db, useTable } from '@/mock/db';
import AdminDialog, { DialogActions, inputClass, labelClass, slugify } from '@/Components/AdminDialog';
import CostChange from '@/Components/CostChange';
import { logPriceChange } from '@/lib/ledger';
import { rupiah } from '@/lib/money';
import { attributesFor, categoryTree } from '@/lib/catalog';

const PRICE_FIELDS = { price: 'Harga jual', original_price: 'Harga coret', cost_price: 'Harga beli' };

/** Price changes of one product, newest first: selling price from edits here, purchase price from restocks. */
/** "Untung Rp 4.000 per unit (33%)" from selling and purchase price inputs; nothing until both are numbers. */
function Margin({ price, cost }) {
    if (price === '' || cost === '') return null;
    const p = Number(price);
    const c = Number(cost);
    if (!Number.isInteger(p) || !Number.isInteger(c) || p <= 0) return null;
    const diff = p - c;
    return (
        <p className={`text-xs mt-1 tabular-nums ${diff < 0 ? 'text-red-400' : 'text-text-muted'}`}>
            {diff < 0 ? `Rugi ${rupiah(-diff)} per unit` : `Untung ${rupiah(diff)} per unit (${Math.round((diff / p) * 100)}% dari harga jual)`}
        </p>
    );
}

function PriceHistory({ product }) {
    const rows = useTable('product_price_histories')
        .filter((h) => h.product_id === product.id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return (
        <div className="col-span-full rounded-xl border border-border bg-dark/50 p-3">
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
const DEFAULT_IMAGE = '/img/product-pod.png'; // shown in the shop until a picture is picked
const MAX_IMAGE_SIDE = 800;
const MAX_PICK_BYTES = 10 * 1024 * 1024;
const MAX_STORED_CHARS = 350 * 1024;

/**
 * Picked file -> small data URL. shortcut: images live inside the mock DB in localStorage (~5 MB for all data),
 * so they are shrunk to 800px WebP; upload to Laravel storage and keep only the path once the backend exists.
 */
async function shrinkImage(file) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    // Safari can't encode WebP and would hand back a large PNG; JPEG is the fallback there
    const type = canvas.toDataURL('image/webp', 0.8).startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
    for (const quality of [0.82, 0.65, 0.5]) {
        const url = canvas.toDataURL(type, quality);
        if (url.length <= MAX_STORED_CHARS) return url;
    }
    return null;
}

function ImagePicker({ value, onChange, className = '' }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const isDefault = !value || value === DEFAULT_IMAGE;

    const pick = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = ''; // picking the same file again still fires onChange
        if (!file) return;
        if (!file.type.startsWith('image/')) return setError('File harus gambar (JPG, PNG atau WebP)');
        if (file.size > MAX_PICK_BYTES) return setError('Gambar maksimal 10 MB');
        setBusy(true);
        setError('');
        try {
            const url = await shrinkImage(file);
            if (url) onChange(url);
            else setError('Gambar masih terlalu besar setelah diperkecil, coba gambar lain');
        } catch {
            setError('Gambar tidak bisa dibaca');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className={className}>
            <span className={labelClass}>Gambar</span>
            <div className="flex items-center gap-4">
                <img src={value || DEFAULT_IMAGE} alt="" className="w-16 h-16 rounded-xl object-contain bg-dark border border-border shrink-0" />
                <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap gap-2">
                        <label className={`h-10 px-4 inline-flex items-center rounded-lg bg-raised border border-border text-text-primary text-sm font-medium transition-colors focus-within:ring-1 focus-within:ring-primary ${busy ? 'opacity-60' : 'hover:bg-border cursor-pointer'}`}>
                            {busy ? 'Memproses…' : isDefault ? 'Pilih gambar' : 'Ganti gambar'}
                            <input type="file" accept="image/*" className="sr-only" onChange={pick} disabled={busy} />
                        </label>
                        {!isDefault && (
                            <button type="button" onClick={() => onChange(DEFAULT_IMAGE)} className="h-10 px-3 rounded-lg text-sm text-text-secondary hover:text-red-400 transition-colors">Hapus</button>
                        )}
                    </div>
                    <p className="text-xs" role={error ? 'alert' : undefined}>
                        {error
                            ? <span className="text-red-400">{error}</span>
                            : <span className="text-text-muted">{isDefault ? 'Belum ada gambar, toko memakai gambar bawaan.' : 'JPG, PNG atau WebP. Diperkecil otomatis ke 800px.'}</span>}
                    </p>
                </div>
            </div>
        </div>
    );
}

const empty = {
    name: '', sku: '', category_id: '', brand_id: '', price: '', original_price: '', stock: '0', qtyIn: '', costIn: '',
    status: 'active', badge: '', image: DEFAULT_IMAGE, description: '', specs: '', rating: 0, total_reviews: 0,
};
// Attribute inputs are strings in the form; bool becomes 'yes' / 'no'
const attrsToForm = (a = {}) => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v === true ? 'yes' : v === false ? 'no' : String(v)]));
const toForm = (p) => (p?.id
    ? { ...empty, ...p, attrs: attrsToForm(p.attributes), price: String(p.price), original_price: p.original_price ?? '', stock: String(p.stock), category_id: p.category_id ?? '', brand_id: p.brand_id ?? '', badge: p.badge ?? '', sku: p.sku ?? '', specs: (p.specs ?? []).join('\n') }
    : { ...empty, attrs: {} });

/**
 * Add / edit product dialog, shared by Barang and Restock.
 * `product`: null = closed, {} = new, a row = edit. Remount it with a `key` when `product` changes.
 * `restock`: new product inside a restock. The stock field becomes "Jumlah masuk"; the product is saved with
 * stock 0 and onSaved(row, qtyIn, costIn) lets the restock record the incoming units (so history shows 0 → n)
 * and pre-fill the purchase price, which is only stored on the product when the restock is saved.
 */
export default function ProductFormDialog({ product, onClose, onSaved, restock = false }) {
    const products = useTable('products');
    const categories = useTable('categories');
    const brands = useTable('brands');
    const attributes = useTable('attributes');
    const categoryAttributes = useTable('category_attributes');
    const [form, setForm] = useState(() => (product ? toForm(product) : null));
    // Filterable attributes of the chosen category (and its group), e.g. battery mAh for Pod System
    const attrDefs = form?.category_id ? attributesFor(Number(form.category_id), { categories, attributes, categoryAttributes }) : [];
    const setAttr = (key) => (e) => setForm({ ...form, attrs: { ...form.attrs, [key]: e.target.value } });
    const [error, setError] = useState('');
    // Optional fields start folded, unless this product already uses them
    const [extrasOpen] = useState(() => !!(product?.badge || product?.description || product?.specs?.length || (restock && product?.original_price)));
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
        const costIn = form.costIn === '' ? null : Number(form.costIn);
        if (!form.name.trim()) return setError('Nama barang wajib diisi');
        if (form.price === '' || !Number.isInteger(price) || price < 0) return setError('Harga harus rupiah bulat, 0 atau lebih');
        if (original !== null && (!Number.isInteger(original) || !(original > price))) return setError('Harga coret harus rupiah bulat dan lebih besar dari harga jual');
        if (!Number.isInteger(stock) || stock < 0) return setError('Stok harus bilangan bulat 0 atau lebih');
        if (restock && (!Number.isInteger(qtyIn) || qtyIn < 0)) return setError('Jumlah masuk harus bilangan bulat 0 atau lebih');
        if (restock && costIn !== null && (!Number.isInteger(costIn) || costIn < 0)) return setError('Harga beli harus rupiah bulat, 0 atau lebih');
        const sku = form.sku.trim();
        if (sku && products.some((p) => p.sku === sku && p.id !== form.id)) return setError(`SKU ${sku} sudah dipakai`);
        const name = form.name.trim();
        if (!form.id && products.some((p) => p.name.toLowerCase() === name.toLowerCase())) return setError(`Barang "${name}" sudah ada`);
        // Only the attributes of the current category are kept; empty ones are left out
        const attrs = {};
        for (const a of attrDefs) {
            const v = (form.attrs?.[a.key] ?? '').trim();
            if (v === '') continue;
            if (a.type === 'range') {
                if (!(Number(v) >= 0)) return setError(`${a.label} harus angka 0 atau lebih`);
                attrs[a.key] = Number(v);
            } else {
                attrs[a.key] = a.type === 'bool' ? v === 'yes' : v;
            }
        }

        const row = {
            name, sku: sku || null, slug: slugify(name),
            category_id: form.category_id ? Number(form.category_id) : null,
            brand_id: form.brand_id ? Number(form.brand_id) : null,
            price, original_price: original, stock, status: form.status,
            badge: form.badge.trim() || null, image: form.image, description: form.description,
            specs: form.specs.split('\n').map((s) => s.trim()).filter(Boolean),
            rating: form.rating ?? 0, total_reviews: form.total_reviews ?? 0,
            attributes: attrs,
        };
        if (form.id) {
            // Selling price is set only here, so every change is logged for the price history
            ['price', 'original_price'].forEach((field) =>
                logPriceChange({ product: { id: form.id, name }, field, oldValue: product[field], newValue: row[field], source: 'edit' }, staff));
            db.update('products', form.id, row);
            onSaved?.({ ...row, id: form.id }, 0);
        } else {
            onSaved?.(db.insert('products', row), qtyIn, costIn);
        }
    };

    return (
        <AdminDialog show={!!form} onClose={onClose} title={form?.id ? 'Edit Barang' : restock ? 'Barang baru untuk restock' : 'Tambah Barang'} wide="xl">
            {form && (
                // Three columns on desktop so the main fields fit without scrolling; optional ones are folded below
                <form onSubmit={save} className="grid sm:grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-3">
                    <div className="sm:col-span-2"><label className={labelClass} htmlFor="p-name">Nama barang</label><input id="p-name" autoFocus className={inputClass} value={form.name} onChange={set('name')} required /></div>
                    <div><label className={labelClass} htmlFor="p-sku">SKU</label><input id="p-sku" className={`${inputClass} font-mono`} value={form.sku} onChange={set('sku')} placeholder={nextSku} /></div>
                    <div>
                        <label className={labelClass} htmlFor="p-cat">Kategori</label>
                        <select id="p-cat" className={inputClass} value={form.category_id} onChange={set('category_id')}>
                            <option value="">Tanpa kategori</option>
                            {/* Grouped: products normally go in a sub-category */}
                            {categoryTree(categories, []).map((g) => (g.children.length ? (
                                <optgroup key={g.id} label={g.name}>
                                    {g.children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </optgroup>
                            ) : <option key={g.id} value={g.id}>{g.name}</option>))}
                        </select>
                    </div>
                    <div>
                        <label className={labelClass} htmlFor="p-brand">Merek</label>
                        <select id="p-brand" className={inputClass} value={form.brand_id} onChange={set('brand_id')}>
                            <option value="">Tanpa merek</option>
                            {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className={labelClass} htmlFor="p-status">Status</label>
                        <select id="p-status" className={inputClass} value={form.status} onChange={set('status')}>
                            {Object.entries(PRODUCT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}{k === 'draft' ? ' (tidak tampil di toko)' : ''}</option>)}
                        </select>
                    </div>
                    <div><label className={labelClass} htmlFor="p-price">Harga jual (Rp)</label><input id="p-price" type="number" step="1000" min="0" className={inputClass} value={form.price} onChange={set('price')} required /></div>
                    {restock ? (
                        <>
                            <div><label className={labelClass} htmlFor="p-qtyin">Jumlah masuk</label><input id="p-qtyin" type="number" step="1" min="0" className={inputClass} value={form.qtyIn} onChange={set('qtyIn')} placeholder="0" /></div>
                            <div>
                                <label className={labelClass} htmlFor="p-cost">Harga beli /unit (opsional)</label>
                                <input id="p-cost" type="number" step="1" min="0" inputMode="numeric" className={inputClass} value={form.costIn} onChange={set('costIn')} placeholder="Dari supplier" />
                                <Margin price={form.price} cost={form.costIn} />
                            </div>
                        </>
                    ) : (
                        <>
                            <div><label className={labelClass} htmlFor="p-orig">Harga coret (Rp)</label><input id="p-orig" type="number" step="1000" min="0" className={inputClass} value={form.original_price} onChange={set('original_price')} placeholder="Jika diskon" /></div>
                            <div><label className={labelClass} htmlFor="p-stock">Stok</label><input id="p-stock" type="number" step="1" min="0" className={inputClass} value={form.stock} onChange={set('stock')} required /></div>
                        </>
                    )}
                    {attrDefs.length > 0 && (
                        <fieldset className="col-span-full rounded-xl border border-border p-3">
                            <legend className="px-1 text-sm font-medium text-text-primary">Atribut filter <span className="text-text-muted font-normal">· dipakai di filter toko</span></legend>
                            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-3">
                                {attrDefs.map((a) => (
                                    <div key={a.key}>
                                        <label className={labelClass} htmlFor={`p-attr-${a.key}`}>{a.label}{a.unit ? ` (${a.unit})` : ''}</label>
                                        {a.type === 'range' ? (
                                            <input id={`p-attr-${a.key}`} type="number" step="any" min="0" inputMode="decimal" className={inputClass} value={form.attrs?.[a.key] ?? ''} onChange={setAttr(a.key)} placeholder="-" />
                                        ) : (
                                            <select id={`p-attr-${a.key}`} className={inputClass} value={form.attrs?.[a.key] ?? ''} onChange={setAttr(a.key)}>
                                                <option value="">-</option>
                                                {(a.type === 'bool' ? [{ value: 'yes', label: 'Ya' }, { value: 'no', label: 'Tidak' }] : a.options).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                            </select>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </fieldset>
                    )}
                    <ImagePicker className="col-span-full" value={form.image} onChange={(image) => setForm((f) => ({ ...f, image }))} />
                    {form.id && <PriceHistory product={product} />}

                    <details open={extrasOpen} className="col-span-full group rounded-xl border border-border">
                        <summary className="flex items-center justify-between gap-3 px-3 py-2.5 cursor-pointer list-none text-sm text-text-secondary hover:text-text-primary [&::-webkit-details-marker]:hidden">
                            <span>
                                <span className="font-medium text-text-primary">Detail lainnya</span>
                                <span className="text-text-muted"> · opsional: badge{restock ? ', harga coret' : ''}, deskripsi, spesifikasi</span>
                            </span>
                            <svg className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                        </summary>
                        <div className="grid sm:grid-cols-2 gap-x-4 gap-y-3 px-3 pb-3">
                            <div><label className={labelClass} htmlFor="p-badge">Badge</label><input id="p-badge" className={inputClass} value={form.badge} onChange={set('badge')} placeholder="New, Sale, Hot" /></div>
                            {restock && (
                                <div><label className={labelClass} htmlFor="p-orig">Harga coret (Rp)</label><input id="p-orig" type="number" step="1000" min="0" className={inputClass} value={form.original_price} onChange={set('original_price')} placeholder="Kosongkan jika tidak diskon" /></div>
                            )}
                            <div className="col-span-full"><label className={labelClass} htmlFor="p-desc">Deskripsi</label><textarea id="p-desc" rows={3} className={`${inputClass} h-auto py-2`} value={form.description} onChange={set('description')} /></div>
                            <div className="col-span-full"><label className={labelClass} htmlFor="p-specs">Spesifikasi (satu per baris)</label><textarea id="p-specs" rows={3} className={`${inputClass} h-auto py-2 font-mono`} value={form.specs} onChange={set('specs')} placeholder={'1000mAh\n2ml\n0.8Ω'} /></div>
                        </div>
                    </details>

                    {restock && (
                        <p className="col-span-full text-xs text-text-muted">
                            Barang langsung tersimpan dengan stok 0. Jumlah masuk dan harga beli diisikan ke daftar restock; stok bertambah dan harga beli tercatat di riwayat harga saat restock disimpan.
                        </p>
                    )}
                    {/* Save stays in reach at the bottom of the screen however long the form gets */}
                    <div className="col-span-full sticky bottom-0 -mx-6 -mb-6 mt-1 px-6 py-4 bg-surface border-t border-border rounded-b-2xl">
                        {error && <p className="text-sm text-red-400 mb-3" role="alert">{error}</p>}
                        <DialogActions className="" onCancel={onClose} submitLabel={form.id ? 'Simpan perubahan' : restock ? 'Tambah ke restock' : 'Tambah'} />
                    </div>
                </form>
            )}
        </AdminDialog>
    );
}
