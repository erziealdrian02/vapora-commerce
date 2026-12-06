import { useEffect, useLayoutEffect, useState } from 'react';
import BrandLogo from '@/Components/BrandLogo';
import { BRAND } from '@/config/brand';
import { Link, usePage } from '@inertiajs/react';
import { db, SAVE_FAILED } from '@/mock/db';
import { useAlert } from '@/Contexts/AlertContext';
import AdminDialog, { DialogActions } from '@/Components/AdminDialog';

const SidebarContent = ({ user, getNavClass, setSidebarOpen }) => (
    <>
        {/* Logo Area */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-border shrink-0">
            <Link href="/dashboard" aria-label={`${BRAND.name} Admin`} className="flex items-center gap-3 min-w-0">
                <BrandLogo variant="horizontal" size="md" alt="" className="h-9 w-auto" />
            </Link>
            {/* Close button inside mobile sidebar */}
            {setSidebarOpen && (
                <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-text-secondary hover:text-white p-2">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            )}
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5 relative [scrollbar-width:thin]">
            <div className="text-xs font-medium text-text-muted px-3 mb-1">Main</div>
            <Link href="/dashboard" className={getNavClass('/dashboard')} onClick={() => setSidebarOpen && setSidebarOpen(false)}>
                <svg className="w-[1.125rem] h-[1.125rem] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                Dashboard
            </Link>

            <div className="text-xs font-medium text-text-muted px-3 pt-4 mb-1">Sales</div>
            <Link href="/admin/orders" className={getNavClass('/admin/orders')} onClick={() => setSidebarOpen && setSidebarOpen(false)}>
                <svg className="w-[1.125rem] h-[1.125rem] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                Pesanan List
            </Link>
            <Link href="/admin/pos" className={getNavClass('/admin/pos')} onClick={() => setSidebarOpen && setSidebarOpen(false)}>
                <svg className="w-[1.125rem] h-[1.125rem] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                Membuat Pesanan (POS)
            </Link>

            <div className="text-xs font-medium text-text-muted px-3 pt-4 mb-1">Stock</div>
            {/* exact: /admin/restock must not light up on /admin/restock/history */}
            <Link href="/admin/restock" className={getNavClass('/admin/restock', true)} onClick={() => setSidebarOpen && setSidebarOpen(false)}>
                <svg className="w-[1.125rem] h-[1.125rem] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 4v12m0 0l-4-4m4 4l4-4" /></svg>
                Restock
            </Link>
            <Link href="/admin/restock/history" className={getNavClass('/admin/restock/history')} onClick={() => setSidebarOpen && setSidebarOpen(false)}>
                <svg className="w-[1.125rem] h-[1.125rem] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Riwayat Restock
            </Link>

            <div className="text-xs font-medium text-text-muted px-3 pt-4 mb-1">Keuangan</div>
            <Link href="/admin/ledger" className={getNavClass('/admin/ledger')} onClick={() => setSidebarOpen && setSidebarOpen(false)}>
                <svg className="w-[1.125rem] h-[1.125rem] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13M12 6.253C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                Buku Besar
            </Link>

            <div className="text-xs font-medium text-text-muted px-3 pt-4 mb-1">Catalog</div>
            <Link href="/admin/products" className={getNavClass('/admin/products')} onClick={() => setSidebarOpen && setSidebarOpen(false)}>
                <svg className="w-[1.125rem] h-[1.125rem] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                Barang
            </Link>
            <Link href="/admin/categories" className={getNavClass('/admin/categories')} onClick={() => setSidebarOpen && setSidebarOpen(false)}>
                <svg className="w-[1.125rem] h-[1.125rem] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
                Kategori
            </Link>
            <Link href="/admin/brands" className={getNavClass('/admin/brands')} onClick={() => setSidebarOpen && setSidebarOpen(false)}>
                <svg className="w-[1.125rem] h-[1.125rem] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                Merek
            </Link>

            <div className="text-xs font-medium text-text-muted px-3 pt-4 mb-1">System</div>
            <Link href="/admin/users" className={getNavClass('/admin/users')} onClick={() => setSidebarOpen && setSidebarOpen(false)}>
                <svg className="w-[1.125rem] h-[1.125rem] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                Manajemen User
            </Link>
            <Link href="/admin/settings" className={getNavClass('/admin/settings')} onClick={() => setSidebarOpen && setSidebarOpen(false)}>
                <svg className="w-[1.125rem] h-[1.125rem] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                Tampilan Web (CMS)
            </Link>
        </div>

        {/* Bottom User Info */}
        <div className="p-3 border-t border-border shrink-0">
            <div className="flex items-center gap-3 bg-surface p-2.5 rounded-xl border border-border">
                <div className="w-9 h-9 shrink-0 bg-primary/20 rounded-lg flex items-center justify-center text-primary font-bold">
                    {user.name.substring(0, 1).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                    <h4 className="text-text-primary text-sm font-semibold truncate">{user.name}</h4>
                    <p className="text-text-secondary text-xs truncate">{user.email}</p>
                </div>
            </div>
        </div>
    </>
);

export default function AdminLayout({ header, children }) {
    const user = usePage().props.auth.user || { name: 'Admin Vaporix', email: 'admin@vaporix.test' };
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [confirmReset, setConfirmReset] = useState(false);
    const { showAlert } = useAlert();

    // Admin-only denser scale on scaled laptop screens (rule in app.css); layout effect so there's no flash
    useLayoutEffect(() => {
        document.documentElement.classList.add('admin-compact');
        return () => document.documentElement.classList.remove('admin-compact');
    }, []);

    // The browser refused to save the mock DB (storage full): the last change is gone after a reload
    useEffect(() => {
        const warn = () => showAlert('Penyimpanan browser penuh. Perubahan terakhir hanya bertahan sampai halaman dimuat ulang. Hapus gambar besar atau reset data mock.', 'error');
        window.addEventListener(SAVE_FAILED, warn);
        return () => window.removeEventListener(SAVE_FAILED, warn);
    }, [showAlert]);

    const getNavClass = (path, exact = false) => {
        const currentPath = window.location.pathname;
        const isActive = currentPath === path || (!exact && path !== '/dashboard' && currentPath.startsWith(path));
        return `flex items-center gap-3 px-3 h-9 rounded-lg text-sm whitespace-nowrap transition-colors duration-200 ${
            isActive 
            ? 'bg-primary text-on-primary font-medium' 
            : 'text-text-secondary hover:bg-surface hover:text-text-primary'
        }`;
    };

    return (
        <div className="flex h-screen overflow-hidden bg-dark text-text-primary font-sans relative">
            
            {/* Desktop Sidebar (Always visible on large screens) */}
            <aside className="hidden lg:flex w-60 flex-col bg-dark border-r border-border shrink-0 z-40">
                <SidebarContent user={user} getNavClass={getNavClass} />
            </aside>

            {/* Mobile Sidebar Overlay (Toggled) */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <aside className="w-64 h-full bg-dark border-r border-border flex flex-col shadow-2xl relative z-20">
                        <SidebarContent user={user} getNavClass={getNavClass} setSidebarOpen={setSidebarOpen} />
                    </aside>
                    {/* Dark Background / Click Outside to Close */}
                    <div className="flex-1 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)}></div>
                </div>
            )}

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {/* Topbar */}
                <header className="h-16 bg-dark/95 backdrop-blur-md border-b border-border flex items-center justify-between gap-4 px-4 sm:px-6 shrink-0 z-30">
                    <div className="flex items-center gap-3 min-w-0">
                        <button 
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden text-text-secondary hover:text-text-primary p-1"
                        >
                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
                        </button>
                        {/* Mobile header: icon only, the sidebar with the full logo is hidden below lg */}
                        <Link href="/dashboard" aria-label={`${BRAND.name} Admin`} className="lg:hidden shrink-0">
                            <BrandLogo variant="icon" size="sm" alt="" className="h-8 w-8" />
                        </Link>
                        {header && <h1 className="text-lg sm:text-xl font-semibold text-text-primary truncate">{header}</h1>}
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                        <button onClick={() => setConfirmReset(true)} className="text-sm font-medium text-text-secondary hover:text-text-primary hidden sm:block border-r border-border pr-4">
                            Reset data mock
                        </button>
                        <Link href="/" className="text-sm font-medium text-text-secondary hover:text-text-primary hidden sm:block border-r border-border pr-4">
                            Lihat Website
                        </Link>
                        <Link method="post" href={route('logout')} as="button" title="Logout" className="text-red-400 hover:text-red-300 transition-colors p-1">
                            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        </Link>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-4 sm:p-6 2xl:p-8 bg-[#0f111a]"> {/* Background kontras untuk layar konten */}
                    {children}
                </main>
            </div>

            <AdminDialog show={confirmReset} onClose={() => setConfirmReset(false)} title="Reset data mock?">
                <p className="text-sm text-text-secondary">Semua perubahan barang, kategori, merek, user, pesanan, restock, riwayat harga dan buku besar di browser ini dikembalikan ke data awal dari seed SQL.</p>
                <DialogActions onCancel={() => setConfirmReset(false)} submitLabel="Reset" danger onSubmit={() => { db.reset(); setConfirmReset(false); showAlert('Data mock dikembalikan ke awal'); }} />
            </AdminDialog>
        </div>
    );
}
