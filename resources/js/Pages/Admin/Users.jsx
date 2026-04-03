import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';

export default function Users() {
    const users = [
        { id: 1, name: 'Admin Vaporix', email: 'admin@vaporix.test', role: 'Super Admin', status: 'Active', joined: '2026-01-15' },
        { id: 2, name: 'Kasir Cabang 1', email: 'kasir1@vaporix.test', role: 'Staff/Kasir', status: 'Active', joined: '2026-02-10' },
        { id: 3, name: 'Budi Santoso', email: 'budi@example.com', role: 'Customer', status: 'Active', joined: '2026-03-20' },
        { id: 4, name: 'Siti Aminah', email: 'siti@example.com', role: 'Customer', status: 'Inactive', joined: '2026-03-25' },
    ];

    return (
        <AdminLayout header="Manajemen Pengelola & User">
            <Head title="Admin - Users" />

            <div className="bg-surface border border-border rounded-3xl p-6 lg:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div className="relative">
                        <input 
                            type="text" 
                            placeholder="Cari email / nama user..." 
                            className="bg-dark border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary w-full sm:w-80"
                        />
                        <svg className="w-5 h-5 text-text-secondary absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                    
                    <button className="bg-primary text-white font-semibold flex items-center gap-2 px-5 py-2.5 rounded-xl hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
                        Tambah Akun
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-border text-text-secondary text-xs uppercase tracking-wider font-semibold">
                                <th className="pb-4 pl-4 pr-6">Data Pribadi</th>
                                <th className="pb-4 px-6 text-center">Tipe Akun</th>
                                <th className="pb-4 px-6 text-center">Status</th>
                                <th className="pb-4 px-6 text-center">Bergabung</th>
                                <th className="pb-4 pr-4 pl-6 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50 text-sm">
                            {users.map((u) => (
                                <tr key={u.id} className="hover:bg-dark/50 transition-colors group">
                                    <td className="py-4 pl-4 pr-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-primary/10 rounded-xl border border-primary/20 flex items-center justify-center text-primary font-bold shadow-inner">
                                                {u.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="text-text-primary font-bold">{u.name}</div>
                                                <div className="text-text-secondary text-xs mt-0.5">{u.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                        <span className={`inline-flex px-2.5 py-1 rounded-md text-xs font-bold border tracking-wide uppercase ${
                                            u.role === 'Super Admin' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 
                                            u.role === 'Staff/Kasir' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 
                                            'bg-surface border-border text-text-secondary'
                                        }`}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                        <div className="flex items-center justify-center gap-1.5 font-medium text-xs">
                                            <span className={`w-2 h-2 rounded-full ${u.status === 'Active' ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
                                            <span className={u.status === 'Active' ? 'text-emerald-400' : 'text-red-400 uppercase tracking-widest text-[10px]'}>{u.status}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-center text-text-secondary text-xs font-mono">
                                        {u.joined}
                                    </td>
                                    <td className="py-4 pr-4 pl-6 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="h-8 px-3 rounded-lg border border-border text-text-secondary hover:text-primary hover:border-primary hover:bg-surface transition-all">Details</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
