import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function Products() {
    // Dummy Products
    const [products, setProducts] = useState([
        { id: 'PRD-001', name: 'Cyber Pulse 220W', category: 'Box Mod', brand: 'Vaporesso', price: 129.99, stock: 45, status: 'Active' },
        { id: 'PRD-002', name: 'Neon Drift 5000', category: 'Disposable', brand: 'ElfBar', price: 19.99, stock: 120, status: 'Active' },
        { id: 'PRD-003', name: 'Nebula X Pro', category: 'Pod System', brand: 'Smok', price: 49.99, stock: 8, status: 'Low Stock' },
        { id: 'PRD-004', name: 'Quantum Coil 0.2Ω', category: 'Accessories', brand: 'GeekVape', price: 14.50, stock: 0, status: 'Out of Stock' },
        { id: 'PRD-005', name: 'Hologram Juice - Mango', category: 'E-Liquid', brand: 'Nasty', price: 24.00, stock: 85, status: 'Active' },
    ]);

    return (
        <AdminLayout header="Manajemen Barang">
            <Head title="Admin - Products" />

            <div className="bg-surface border border-border rounded-3xl p-6 lg:p-8">
                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div className="relative">
                        <input 
                            type="text" 
                            placeholder="Cari nama atau ID produk..." 
                            className="bg-dark border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary w-full sm:w-80"
                        />
                        <svg className="w-5 h-5 text-text-secondary absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                    
                    <button className="bg-primary text-on-primary font-semibold flex items-center gap-2 px-5 py-2.5 rounded-xl hover:bg-primary-hover transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                        Tambah Barang
                    </button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-border text-text-secondary text-sm uppercase tracking-wider">
                                <th className="pb-4 pr-6 pl-2 font-semibold">Produk</th>
                                <th className="pb-4 px-6 font-semibold">Kategori</th>
                                <th className="pb-4 px-6 font-semibold">Harga</th>
                                <th className="pb-4 px-6 font-semibold">Stok</th>
                                <th className="pb-4 px-6 font-semibold">Status</th>
                                <th className="pb-4 pl-6 text-right font-semibold">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                            {products.map((p, i) => (
                                <tr key={i} className="hover:bg-dark/50 transition-colors group">
                                    <td className="py-4 pr-6 pl-2">
                                        <div className="flex flex-col">
                                            <span className="text-text-primary font-semibold">{p.name}</span>
                                            <span className="text-text-secondary text-xs font-mono mt-0.5">{p.id}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="text-sm text-text-secondary">{p.category}</div>
                                        <div className="text-xs text-text-secondary opacity-70">{p.brand}</div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="text-sm font-bold text-text-primary">${p.price.toFixed(2)}</div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="text-sm font-medium text-text-primary">{p.stock}</div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className={`text-xs font-bold px-2.5 py-1 rounded-md tracking-wide ${
                                            p.status === 'Active' ? 'bg-emerald-400/10 text-emerald-400' :
                                            p.status === 'Low Stock' ? 'bg-amber-400/10 text-amber-400' :
                                            'bg-red-400/10 text-red-400'
                                        }`}>
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="py-4 pl-6 text-right">
                                        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="text-text-secondary hover:text-primary transition-colors p-1" title="Edit">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                            </button>
                                            <button className="text-text-secondary hover:text-red-400 transition-colors p-1" title="Hapus">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between border-t border-border mt-6 pt-6 text-sm">
                    <span className="text-text-secondary">Showing 1 to 5 of 45 results</span>
                    <div className="flex items-center gap-2">
                        <button className="px-3 py-1.5 border border-border rounded-lg text-text-secondary hover:text-text-primary hover:border-text-secondary transition-colors disabled:opacity-50">Prev</button>
                        <button className="px-3 py-1.5 border border-primary bg-primary/10 rounded-lg text-primary font-semibold">1</button>
                        <button className="px-3 py-1.5 border border-border rounded-lg text-text-secondary hover:text-text-primary hover:border-text-secondary transition-colors">2</button>
                        <button className="px-3 py-1.5 border border-border rounded-lg text-text-secondary hover:text-text-primary hover:border-text-secondary transition-colors">Next</button>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
