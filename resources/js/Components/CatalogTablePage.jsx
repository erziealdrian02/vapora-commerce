import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { db, useTable } from '@/mock/db';
import { useAlert } from '@/Contexts/AlertContext';
import { ConfirmDelete, RowActions, inputClass, labelClass, slugify } from '@/Components/AdminDialog';

/**
 * Shared CRUD page for small lookup tables (categories, brands): add/edit form on the left, table on the right.
 * `fields` are extra text columns besides name/slug, e.g. [{ key: 'origin', label: 'Negara Asal' }].
 * `tree`: rows have parent_id (two levels: group -> sub-category). Adds an "Induk" select and shows the table as a tree.
 */
export default function CatalogTablePage({ table, fk, title, noun, header, fields = [], namePlaceholder, tree = false }) {
    const rows = useTable(table);
    const products = useTable('products');
    const { showAlert } = useAlert();

    const blank = { name: '', slug: '', parent_id: '', ...Object.fromEntries(fields.map((f) => [f.key, ''])) };
    const [form, setForm] = useState(blank);
    const [slugTouched, setSlugTouched] = useState(false);
    const [error, setError] = useState('');
    const [query, setQuery] = useState('');
    const [toDelete, setToDelete] = useState(null);

    // A group counts its sub-categories' products too
    const childIds = (id) => (tree ? rows.filter((r) => r.parent_id === id).map((r) => r.id) : []);
    const countOf = (id) => products.filter((p) => p[fk] === id || childIds(id).includes(p[fk])).length;
    const q = query.trim().toLowerCase();
    const bySort = (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.name.localeCompare(b.name);
    const isGroup = (r) => r.parent_id == null || !rows.some((x) => x.id === r.parent_id);
    const groups = tree ? rows.filter(isGroup).sort(bySort) : [];
    // Tree order: each group followed by its sub-categories
    const ordered = tree ? groups.flatMap((g) => [g, ...rows.filter((r) => r.parent_id === g.id).sort(bySort)]) : rows;
    const visible = ordered.filter((r) => !q || r.name.toLowerCase().includes(q));

    const reset = () => { setForm(blank); setSlugTouched(false); setError(''); };
    const edit = (r) => { setForm({ ...blank, ...r, parent_id: r.parent_id ?? '' }); setSlugTouched(true); setError(''); };

    const save = (e) => {
        e.preventDefault();
        const name = form.name.trim();
        const slug = slugify(form.slug || name);
        if (!name) return setError(`Nama ${noun} wajib diisi`);
        if (rows.some((r) => r.slug === slug && r.id !== form.id)) return setError(`Slug "${slug}" sudah dipakai`);
        const data = { name, slug, ...Object.fromEntries(fields.map((f) => [f.key, (form[f.key] ?? '').trim() || null])) };
        if (tree) {
            const parentId = form.parent_id === '' ? null : Number(form.parent_id);
            if (parentId && form.id && childIds(form.id).length) return setError('Kategori ini punya sub-kategori, jadi harus tetap grup utama');
            const prev = rows.find((r) => r.id === form.id);
            const siblings = rows.filter((r) => (r.parent_id ?? null) === parentId && r.id !== form.id);
            data.parent_id = parentId;
            // Same group keeps its place; new or moved goes last in its group
            data.sort_order = prev && (prev.parent_id ?? null) === parentId ? prev.sort_order ?? 0 : Math.max(0, ...siblings.map((r) => r.sort_order ?? 0)) + 1;
        }
        if (form.id) db.update(table, form.id, data); else db.insert(table, data);
        showAlert(form.id ? `${title} diperbarui` : `${title} ditambahkan`);
        reset();
    };

    return (
        <AdminLayout header={header}>
            <Head title={`Admin - ${title}`} />

            <div className="grid lg:grid-cols-3 gap-8">
                <form onSubmit={save} className="lg:col-span-1 bg-surface border border-border rounded-3xl p-6 h-fit space-y-4">
                    <h3 className="text-lg font-semibold text-text-primary mb-2">{form.id ? `Edit ${noun}` : `Tambah ${noun}`}</h3>
                    <div>
                        <label className={labelClass} htmlFor={`${table}-name`}>Nama {noun}</label>
                        <input
                            id={`${table}-name`}
                            className={inputClass}
                            value={form.name}
                            placeholder={namePlaceholder}
                            onChange={(e) => setForm({ ...form, name: e.target.value, slug: slugTouched ? form.slug : slugify(e.target.value) })}
                        />
                    </div>
                    <div>
                        <label className={labelClass} htmlFor={`${table}-slug`}>Slug (URL)</label>
                        <input id={`${table}-slug`} className={`${inputClass} font-mono`} value={form.slug} onChange={(e) => { setSlugTouched(true); setForm({ ...form, slug: e.target.value }); }} />
                    </div>
                    {tree && (
                        <div>
                            <label className={labelClass} htmlFor={`${table}-parent`}>Induk</label>
                            <select id={`${table}-parent`} className={inputClass} value={form.parent_id} onChange={(e) => setForm({ ...form, parent_id: e.target.value })} disabled={!!form.id && childIds(form.id).length > 0}>
                                <option value="">Tanpa induk (grup utama)</option>
                                {groups.filter((g) => g.id !== form.id).map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                            </select>
                        </div>
                    )}
                    {fields.map((f) => (
                        <div key={f.key}>
                            <label className={labelClass} htmlFor={`${table}-${f.key}`}>{f.label}</label>
                            <input id={`${table}-${f.key}`} className={inputClass} value={form[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                        </div>
                    ))}
                    {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
                    <div className="flex gap-3 pt-2">
                        {form.id && <button type="button" onClick={reset} className="flex-1 h-10 rounded-lg bg-raised border border-border text-text-primary text-sm font-medium hover:bg-border transition-colors">Batal</button>}
                        <button type="submit" className="flex-1 h-10 rounded-lg bg-primary text-on-primary text-sm font-medium hover:bg-primary-hover transition-colors">
                            {form.id ? 'Simpan perubahan' : `Simpan ${noun}`}
                        </button>
                    </div>
                </form>

                <div className="lg:col-span-2 bg-surface border border-border rounded-3xl p-6">
                    <div className="flex items-center justify-between gap-4 mb-6">
                        <h3 className="text-lg font-semibold text-text-primary">
                            Daftar {noun} <span className="text-text-muted text-sm font-normal tabular-nums ml-1">{rows.length}</span>
                        </h3>
                        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari" aria-label={`Cari ${noun}`} className="bg-dark border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary w-40" />
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="border-y border-border text-text-secondary">
                                    <th className="py-3 px-4 font-medium">Nama</th>
                                    <th className="py-3 px-4 font-medium">Slug</th>
                                    {fields.map((f) => <th key={f.key} className="py-3 px-4 font-medium">{f.label}</th>)}
                                    <th className="py-3 px-4 font-medium text-right">Produk</th>
                                    <th className="py-3 px-4 font-medium text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/50">
                                {visible.map((r) => (
                                    <tr key={r.id} className={`transition-colors ${form.id === r.id ? 'bg-raised' : 'hover:bg-dark/50'}`}>
                                        <td className={`py-3 px-4 text-text-primary ${tree && !isGroup(r) ? 'pl-9 font-normal' : 'font-medium'}`}>
                                            {tree && !isGroup(r) && <span className="text-text-muted mr-1.5" aria-hidden="true">└</span>}
                                            {r.name}
                                        </td>
                                        <td className="py-3 px-4 text-text-muted font-mono text-xs">{r.slug}</td>
                                        {fields.map((f) => <td key={f.key} className="py-3 px-4 text-text-secondary">{r[f.key] ?? '-'}</td>)}
                                        <td className="py-3 px-4 text-right text-text-primary tabular-nums">{countOf(r.id)}</td>
                                        <td className="py-3 px-4"><RowActions onEdit={() => edit(r)} onDelete={() => setToDelete(r)} /></td>
                                    </tr>
                                ))}
                                {visible.length === 0 && (
                                    <tr><td colSpan={4 + fields.length} className="py-10 text-center text-text-secondary">{q ? 'Tidak ada yang cocok' : `Belum ada ${noun}`}</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <ConfirmDelete
                item={toDelete}
                label={noun}
                note={[
                    toDelete && products.some((p) => p[fk] === toDelete.id) ? `${products.filter((p) => p[fk] === toDelete.id).length} barang akan jadi tanpa ${noun}.` : '',
                    toDelete && childIds(toDelete.id).length ? `${childIds(toDelete.id).length} sub-kategori jadi grup utama.` : '',
                ].filter(Boolean).join(' ')}
                onClose={() => setToDelete(null)}
                onConfirm={(r) => { db.remove(table, r.id); if (form.id === r.id) reset(); showAlert(`${title} dihapus`); }}
            />
        </AdminLayout>
    );
}
