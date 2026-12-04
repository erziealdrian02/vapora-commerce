import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';

export default function Categories() {
    const categories = [
        { id: 1, name: 'Box Mod', count: 24, slug: 'box-mod' },
        { id: 2, name: 'Pod System', count: 56, slug: 'pod-system' },
        { id: 3, name: 'Disposable', count: 120, slug: 'disposable' },
        { id: 4, name: 'E-Liquid Freebase', count: 85, slug: 'e-liquid-freebase' },
        { id: 5, name: 'E-Liquid Salt Nic', count: 90, slug: 'e-liquid-salt-nic' },
        { id: 6, name: 'Accessories', count: 42, slug: 'accessories' },
    ];

    return (
        <AdminLayout header="Kategori Produk">
            <Head title="Admin - Categories" />

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Form Tambah */}
                <div className="lg:col-span-1">
                    <div className="bg-surface border border-border rounded-3xl p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full blur-2xl pointer-events-none"></div>
                        <h3 className="text-lg font-bold text-text-primary mb-6">Tambah Kategori</h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1.5">Nama Kategori</label>
                                <input type="text" className="w-full bg-dark border border-border rounded-xl px-4 py-2.5 text-text-primary focus:border-primary focus:ring-1 focus:ring-primary transition-colors text-sm" placeholder="Contoh: Atomizer" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1.5">Slug (URL)</label>
                                <input type="text" className="w-full bg-dark border border-border/50 rounded-xl px-4 py-2.5 text-text-secondary cursor-not-allowed opacity-50 text-sm" disabled value="otomatis-digenerate" />
                            </div>
                            <button className="w-full bg-primary text-on-primary font-semibold py-3 rounded-xl hover:bg-primary-hover transition-colors mt-2 text-sm">
                                Simpan Kategori
                            </button>
                        </div>
                    </div>
                </div>

                {/* Tabel Kategori */}
                <div className="lg:col-span-2 bg-surface border border-border rounded-3xl p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                            Daftar Kategori
                            <span className="bg-dark text-text-secondary text-xs py-0.5 px-2.5 rounded-full border border-border">{categories.length}</span>
                        </h3>
                        <div className="relative">
                            <input type="text" placeholder="Cari..." className="bg-dark border border-border rounded-lg pl-9 pr-3 py-2 text-xs text-text-primary focus:border-primary" />
                            <svg className="w-4 h-4 text-text-secondary absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-y border-border text-text-secondary text-xs uppercase tracking-wider bg-dark/20">
                                    <th className="py-3 px-4 font-semibold rounded-tl-lg">Nama Kategori</th>
                                    <th className="py-3 px-4 font-semibold">Slug</th>
                                    <th className="py-3 px-4 font-semibold text-center">Jumlah Produk</th>
                                    <th className="py-3 px-4 font-semibold text-right rounded-tr-lg">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/50 text-sm">
                                {categories.map((c) => (
                                    <tr key={c.id} className="hover:bg-dark/50 transition-colors group">
                                        <td className="py-3 px-4 text-text-primary font-medium">{c.name}</td>
                                        <td className="py-3 px-4 text-text-secondary font-mono text-xs">{c.slug}</td>
                                        <td className="py-3 px-4 text-center">
                                            <span className="inline-flex items-center justify-center bg-primary/10 text-primary border border-primary/20 rounded-md px-2 py-0.5 text-xs font-bold min-w-[32px]">
                                                {c.count}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="text-text-secondary hover:text-primary transition-colors p-1" title="Edit"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                                                <button className="text-text-secondary hover:text-red-400 transition-colors p-1" title="Hapus"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
