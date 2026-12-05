import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { db, useTable } from '@/mock/db';
import { useAlert } from '@/Contexts/AlertContext';
import { ConfirmDelete, RowActions } from '@/Components/AdminDialog';
import ProductFormDialog, { PRODUCT_STATUS as STATUS } from '@/Components/ProductFormDialog';
import { rupiah } from '@/lib/money';

export default function Products() {
    const products = useTable('products');
    const categories = useTable('categories');
    const brands = useTable('brands');
    const { showAlert } = useAlert();

    const [query, setQuery] = useState('');
    const [editing, setEditing] = useState(null); // null = closed, {} = new, row = edit
    const [toDelete, setToDelete] = useState(null);

    const nameOf = (list, id) => list.find((r) => r.id === id)?.name ?? '-';
    const q = query.trim().toLowerCase();
    const rows = products.filter((p) => !q || p.name.toLowerCase().includes(q) || (p.sku ?? '').toLowerCase().includes(q));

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
                    <button onClick={() => setEditing({})} className="bg-primary text-on-primary font-semibold flex items-center gap-2 px-5 py-2.5 rounded-xl hover:bg-primary-hover transition-colors">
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
                                        {p.cost_price != null && <div className="text-xs text-text-muted">Beli {rupiah(p.cost_price)}</div>}
                                    </td>
                                    <td className={`py-4 px-6 text-right text-sm tabular-nums ${p.stock < 10 ? 'text-amber-400' : 'text-text-primary'}`}>{p.stock}</td>
                                    <td className="py-4 px-6">
                                        <span className={`text-xs font-medium px-2.5 py-1 rounded-md ${STATUS[p.status]?.cls}`}>{STATUS[p.status]?.label ?? p.status}</span>
                                    </td>
                                    <td className="py-4 pl-6">
                                        <RowActions onEdit={() => setEditing(p)} onDelete={() => setToDelete(p)} />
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

            <ProductFormDialog
                key={editing ? editing.id ?? 'new' : 'closed'}
                product={editing}
                onClose={() => setEditing(null)}
                onSaved={() => { showAlert(editing?.id ? 'Barang diperbarui' : 'Barang ditambahkan'); setEditing(null); }}
            />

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
