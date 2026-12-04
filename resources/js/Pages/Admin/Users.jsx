import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { db, useTable } from '@/mock/db';
import { useAlert } from '@/Contexts/AlertContext';
import AdminDialog, { ConfirmDelete, DialogActions, RowActions, inputClass, labelClass } from '@/Components/AdminDialog';

const ROLES = {
    super_admin: { label: 'Super Admin', cls: 'bg-primary/10 text-primary border-primary/20' },
    staff: { label: 'Staff/Kasir', cls: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    customer: { label: 'Customer', cls: 'bg-surface border-border text-text-secondary' },
};
const empty = { name: '', email: '', phone: '', role: 'customer', status: 'active' };

export default function Users() {
    const users = useTable('users');
    const { showAlert } = useAlert();
    const [query, setQuery] = useState('');
    const [form, setForm] = useState(null);
    const [error, setError] = useState('');
    const [toDelete, setToDelete] = useState(null);

    const q = query.trim().toLowerCase();
    const rows = users.filter((u) => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
    const open = (u) => { setError(''); setForm(u ? { ...u, phone: u.phone ?? '' } : { ...empty }); };

    const save = (e) => {
        e.preventDefault();
        const email = form.email.trim().toLowerCase();
        if (!form.name.trim()) return setError('Nama wajib diisi');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Format email tidak valid');
        if (users.some((u) => u.email === email && u.id !== form.id)) return setError('Email sudah terdaftar');
        const data = { name: form.name.trim(), email, phone: form.phone.trim() || null, role: form.role, status: form.status };
        if (form.id) db.update('users', form.id, data); else db.insert('users', data);
        showAlert(form.id ? 'Akun diperbarui' : 'Akun ditambahkan');
        setForm(null);
    };

    return (
        <AdminLayout header="Manajemen Pengelola & User">
            <Head title="Admin - Users" />

            <div className="bg-surface border border-border rounded-3xl p-6 lg:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div className="relative">
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Cari email atau nama"
                            aria-label="Cari user"
                            className="bg-dark border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary w-full sm:w-80"
                        />
                        <svg className="w-5 h-5 text-text-secondary absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                    <button onClick={() => open(null)} className="bg-primary text-on-primary font-semibold flex items-center gap-2 px-5 py-2.5 rounded-xl hover:bg-primary-hover transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
                        Tambah Akun
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-border text-text-secondary text-sm">
                                <th className="pb-4 pl-4 pr-6 font-medium">Data Pribadi</th>
                                <th className="pb-4 px-6 text-center font-medium">Tipe Akun</th>
                                <th className="pb-4 px-6 text-center font-medium">Status</th>
                                <th className="pb-4 px-6 text-center font-medium">Bergabung</th>
                                <th className="pb-4 pr-4 pl-6 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50 text-sm">
                            {rows.map((u) => (
                                <tr key={u.id} className="hover:bg-dark/50 transition-colors">
                                    <td className="py-4 pl-4 pr-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-raised rounded-xl border border-border flex items-center justify-center text-text-primary font-medium">
                                                {u.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="text-text-primary font-medium">{u.name}</div>
                                                <div className="text-text-secondary text-xs mt-0.5">{u.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                        <span className={`inline-flex px-2.5 py-1 rounded-md text-xs font-medium border ${ROLES[u.role]?.cls}`}>{ROLES[u.role]?.label ?? u.role}</span>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center justify-center gap-1.5 text-xs">
                                            <span className={`w-2 h-2 rounded-full ${u.status === 'active' ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
                                            <span className={u.status === 'active' ? 'text-emerald-400' : 'text-red-400'}>{u.status === 'active' ? 'Active' : 'Inactive'}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-center text-text-secondary text-xs font-mono">{u.created_at?.slice(0, 10)}</td>
                                    <td className="py-4 pr-4 pl-6"><RowActions onEdit={() => open(u)} onDelete={() => setToDelete(u)} /></td>
                                </tr>
                            ))}
                            {rows.length === 0 && (
                                <tr><td colSpan={5} className="py-12 text-center text-text-secondary">{q ? 'Tidak ada user yang cocok' : 'Belum ada user'}</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <AdminDialog show={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit Akun' : 'Tambah Akun'}>
                {form && (
                    <form onSubmit={save} className="space-y-4">
                        <div><label className={labelClass} htmlFor="u-name">Nama</label><input id="u-name" className={inputClass} value={form.name} onChange={set('name')} required /></div>
                        <div><label className={labelClass} htmlFor="u-email">Email</label><input id="u-email" type="email" className={inputClass} value={form.email} onChange={set('email')} required /></div>
                        <div><label className={labelClass} htmlFor="u-phone">Telepon</label><input id="u-phone" className={inputClass} value={form.phone} onChange={set('phone')} placeholder="+62 812-0000-0000" /></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass} htmlFor="u-role">Tipe akun</label>
                                <select id="u-role" className={inputClass} value={form.role} onChange={set('role')}>
                                    {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className={labelClass} htmlFor="u-status">Status</label>
                                <select id="u-status" className={inputClass} value={form.status} onChange={set('status')}>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                        </div>
                        <p className="text-xs text-text-muted">Data mock saja. Login tetap memakai akun di database MySQL.</p>
                        {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
                        <DialogActions onCancel={() => setForm(null)} submitLabel={form.id ? 'Simpan perubahan' : 'Tambah'} />
                    </form>
                )}
            </AdminDialog>

            <ConfirmDelete item={toDelete} label="akun" onClose={() => setToDelete(null)} onConfirm={(u) => { db.remove('users', u.id); showAlert('Akun dihapus'); }} />
        </AdminLayout>
    );
}
