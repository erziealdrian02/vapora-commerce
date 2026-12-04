import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { db, useTable } from '@/mock/db';
import { useAlert } from '@/Contexts/AlertContext';
import AdminDialog, { ConfirmDelete, DialogActions, RowActions, inputClass, labelClass, slugify } from '@/Components/AdminDialog';
import { rupiah } from '@/lib/money';

const STATUS = {
    active: { label: 'Active', cls: 'bg-emerald-400/10 text-emerald-400' },
    low_stock: { label: 'Low Stock', cls: 'bg-amber-400/10 text-amber-400' },
    out_of_stock: { label: 'Out of Stock', cls: 'bg-red-400/10 text-red-400' },
    draft: { label: 'Draft', cls: 'bg-text-muted/10 text-text-secondary' },
};
const IMAGES = ['/img/product-pod.png', '/img/product-boxmod.png', '/img/product-disposable.png', '/img/product-rda.png'];

const empty = {
    name: '', sku: '', category_id: '', brand_id: '', price: '', original_price: '', stock: '0',
    status: 'active', badge: '', image: IMAGES[0], description: '', specs: '', rating: 0, total_reviews: 0,
};

export default function Products() {
    const products = useTable('products');
    const categories = useTable('categories');
    const brands = useTable('brands');
    const { showAlert } = useAlert();

    const [query, setQuery] = useState('');
    const [form, setForm] = useState(null); // null = closed, otherwise the row being edited (id undefined = new)
    const [error, setError] = useState('');
    const [toDelete, setToDelete] = useState(null);

    const nameOf = (list, id) => list.find((r) => r.id === id)?.name ?? '-';
    const q = query.trim().toLowerCase();
    const rows = products.filter((p) => !q || p.name.toLowerCase().includes(q) || (p.sku ?? '').toLowerCase().includes(q));

    const openNew = () => { setError(''); setForm({ ...empty }); };
    const openEdit = (p) => {
        setError('');
        setForm({ ...p, price: String(p.price), original_price: p.original_price ?? '', stock: String(p.stock), category_id: p.category_id ?? '', brand_id: p.brand_id ?? '', badge: p.badge ?? '', specs: (p.specs ?? []).join('\n') });
    };
    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    const save = (e) => {
        e.preventDefault();
        const price = Number(form.price);
        const original = form.original_price === '' ? null : Number(form.original_price);
        const stock = Number(form.stock);
        if (!form.name.trim()) return setError('Nama barang wajib diisi');
        if (form.price === '' || !Number.isInteger(price) || price < 0) return setError('Harga harus rupiah bulat, 0 atau lebih');
        if (original !== null && (!Number.isInteger(original) || !(original > price))) return setError('Harga coret harus rupiah bulat dan lebih besar dari harga jual');
        if (!Number.isInteger(stock) || stock < 0) return setError('Stok harus bilangan bulat 0 atau lebih');
        const sku = form.sku.trim();
        if (sku && products.some((p) => p.sku === sku && p.id !== form.id)) return setError(`SKU ${sku} sudah dipakai`);

        const row = {
            name: form.name.trim(), sku: sku || null, slug: slugify(form.name),
            category_id: form.category_id ? Number(form.category_id) : null,
            brand_id: form.brand_id ? Number(form.brand_id) : null,
            price, original_price: original, stock, status: form.status,
            badge: form.badge.trim() || null, image: form.image, description: form.description,
            specs: form.specs.split('\n').map((s) => s.trim()).filter(Boolean),
            rating: form.rating ?? 0, total_reviews: form.total_reviews ?? 0,
        };
        if (form.id) db.update('products', form.id, row); else db.insert('products', row);
        showAlert(form.id ? 'Barang diperbarui' : 'Barang ditambahkan');
        setForm(null);
    };

    return (
        <AdminLayout header="Manajemen Barang">
            <Head title="Admin - Products" />

            <div className="bg-surface border border-border rounded-3xl p-6 lg:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div className="relative">
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Cari nama atau SKU"
                            aria-label="Cari barang"
                            className="bg-dark border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary w-full sm:w-80"
                        />
                        <svg className="w-5 h-5 text-text-secondary absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                    <button onClick={openNew} className="bg-primary text-on-primary font-semibold flex items-center gap-2 px-5 py-2.5 rounded-xl hover:bg-primary-hover transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                        Tambah Barang
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-border text-text-secondary text-sm">
                                <th className="pb-4 pr-6 pl-2 font-medium">Produk</th>
                                <th className="pb-4 px-6 font-medium">Kategori</th>
                                <th className="pb-4 px-6 font-medium text-right">Harga</th>
                                <th className="pb-4 px-6 font-medium text-right">Stok</th>
                                <th className="pb-4 px-6 font-medium">Status</th>
                                <th className="pb-4 pl-6 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                            {rows.map((p) => (
                                <tr key={p.id} className="hover:bg-dark/50 transition-colors">
                                    <td className="py-4 pr-6 pl-2">
                                        <div className="text-text-primary font-medium">{p.name}</div>
                                        <div className="text-text-muted text-xs font-mono mt-0.5">{p.sku ?? '-'}</div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="text-sm text-text-secondary">{nameOf(categories, p.category_id)}</div>
                                        <div className="text-xs text-text-muted">{nameOf(brands, p.brand_id)}</div>
                                    </td>
                                    <td className="py-4 px-6 text-right tabular-nums">
                                        <div className="text-sm font-medium text-text-primary">{rupiah(p.price)}</div>
                                        {p.original_price && <div className="text-xs text-text-muted line-through">{rupiah(p.original_price)}</div>}
                                    </td>
                                    <td className={`py-4 px-6 text-right text-sm tabular-nums ${p.stock < 10 ? 'text-amber-400' : 'text-text-primary'}`}>{p.stock}</td>
                                    <td className="py-4 px-6">
                                        <span className={`text-xs font-medium px-2.5 py-1 rounded-md ${STATUS[p.status]?.cls}`}>{STATUS[p.status]?.label ?? p.status}</span>
                                    </td>
                                    <td className="py-4 pl-6">
                                        <RowActions onEdit={() => openEdit(p)} onDelete={() => setToDelete(p)} />
                                    </td>
                                </tr>
                            ))}
                            {rows.length === 0 && (
                                <tr><td colSpan={6} className="py-12 text-center text-sm text-text-secondary">{q ? 'Tidak ada barang yang cocok' : 'Belum ada barang'}</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-border mt-6 pt-6 text-sm text-text-secondary tabular-nums">
                    Menampilkan {rows.length} dari {products.length} barang
                </div>
            </div>

            <AdminDialog show={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit Barang' : 'Tambah Barang'} wide>
                {form && (
                    <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2"><label className={labelClass} htmlFor="p-name">Nama barang</label><input id="p-name" className={inputClass} value={form.name} onChange={set('name')} required /></div>
                        <div><label className={labelClass} htmlFor="p-sku">SKU</label><input id="p-sku" className={`${inputClass} font-mono`} value={form.sku ?? ''} onChange={set('sku')} placeholder="PRD-009" /></div>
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
                        <div><label className={labelClass} htmlFor="p-stock">Stok</label><input id="p-stock" type="number" step="1" min="0" className={inputClass} value={form.stock} onChange={set('stock')} required /></div>
                        <div>
                            <label className={labelClass} htmlFor="p-status">Status</label>
                            <select id="p-status" className={inputClass} value={form.status} onChange={set('status')}>
                                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}{k === 'draft' ? ' (tidak tampil di toko)' : ''}</option>)}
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
                        {error && <p className="sm:col-span-2 text-sm text-red-400" role="alert">{error}</p>}
                        <div className="sm:col-span-2"><DialogActions onCancel={() => setForm(null)} submitLabel={form.id ? 'Simpan perubahan' : 'Tambah'} /></div>
                    </form>
                )}
            </AdminDialog>

            <ConfirmDelete
                item={toDelete}
                label="barang"
                note="Barang juga hilang dari toko."
                onClose={() => setToDelete(null)}
                onConfirm={(p) => { db.remove('products', p.id); showAlert('Barang dihapus'); }}
            />
        </AdminLayout>
    );
}
