import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '../Contexts/CartContext';
import BrandLogo from '@/Components/BrandLogo';
import { BRAND, STORE } from '@/config/brand';

const navLinks = [
    { href: '/', label: 'Beranda' },
    { href: '/shop', label: 'Toko' },
    { href: '/about', label: 'Tentang' },
    { href: '/contact', label: 'Kontak' },
];

const icons = {
    home: 'M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1v-9.5z',
    grid: 'M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z',
    cart: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z',
    user: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
};

function Icon({ d, className = 'w-[18px] h-[18px]' }) {
    return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d={d} />
        </svg>
    );
}

function CartBadge({ count, className = '' }) {
    if (count <= 0) return null;
    return (
        <span className={`absolute min-w-4 h-4 px-1 bg-primary text-on-primary text-[11px] font-medium tabular-nums rounded-full flex items-center justify-center ${className}`}>
            {count}
        </span>
    );
}

/** Phones: search the shop from any page. Submits to /shop?q=… */
function MobileSearch() {
    const [q, setQ] = useState(() => (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('q') ?? '' : ''));
    return (
        <form
            role="search"
            onSubmit={(e) => {
                e.preventDefault();
                router.get('/shop', q.trim() ? { q: q.trim() } : {});
            }}
            className="md:hidden pb-3"
        >
            <label htmlFor="store-search" className="sr-only">Cari produk</label>
            <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
                </svg>
                <input
                    id="store-search"
                    type="search"
                    enterKeyHint="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Cari pod, mod, disposable…"
                    className="w-full h-10 rounded-full bg-surface border border-border pl-9 pr-4 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-0 focus:border-text-muted"
                />
            </div>
        </form>
    );
}

export default function VapeStoreLayout({ children }) {
    const { getCartItemCount } = useCart();
    const { url } = usePage();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const navRef = useRef(null);
    const cartCount = getCartItemCount();

    // The phone menu closes on scroll, on a tap outside the header, and on navigation
    useEffect(() => setIsMobileMenuOpen(false), [url]);
    useEffect(() => {
        if (!isMobileMenuOpen) return undefined;
        const close = () => setIsMobileMenuOpen(false);
        const outside = (e) => { if (!navRef.current?.contains(e.target)) close(); };
        window.addEventListener('scroll', close, { passive: true });
        document.addEventListener('pointerdown', outside);
        return () => {
            window.removeEventListener('scroll', close);
            document.removeEventListener('pointerdown', outside);
        };
    }, [isMobileMenuOpen]);

    const isActive = (href) => (href === '/' ? url === '/' : url.startsWith(href));
    const linkClass = (href) =>
        `text-sm transition-colors ${isActive(href) ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'}`;

    // Browsing the catalogue (categories, shop and product pages) lights up Kategori; Beranda is only the home page
    const tabs = [
        { href: '/', label: 'Beranda', icon: icons.home, active: url === '/' },
        { href: '/categories', label: 'Kategori', icon: icons.grid, active: ['/categories', '/shop', '/product'].some((p) => url.startsWith(p)) },
        { href: '/cart', label: 'Keranjang', icon: icons.cart, badge: cartCount, active: url.startsWith('/cart') || url.startsWith('/checkout') },
        { href: '/user/profile', label: 'Akun', icon: icons.user, active: url.startsWith('/user') },
    ];

    return (
        // Phones: room at the bottom for the tab bar (and the home indicator on iPhones)
        <div className="text-text-primary min-h-screen font-sans bg-dark pb-[calc(3.5rem+env(safe-area-inset-bottom))] lg:pb-0">
            <nav ref={navRef} className="fixed top-0 w-full z-50 bg-dark/90 backdrop-blur-md border-b border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="flex items-center justify-between h-14 md:h-16">
                        <Link href="/" aria-label={`${BRAND.name}, beranda`} className="flex items-center shrink-0">
                            {/* Mobile header: icon. Desktop navbar: horizontal logo. */}
                            <BrandLogo variant="icon" size="sm" alt="" className="sm:hidden" />
                            <BrandLogo variant="horizontal" size="md" alt="" className="hidden sm:block" />
                        </Link>
                        <div className="hidden md:flex items-center gap-8">
                            {navLinks.map((l) => (
                                <Link key={l.href} href={l.href} className={linkClass(l.href)}>{l.label}</Link>
                            ))}
                        </div>
                        <div className="flex items-center gap-1">
                            {/* Cart and account live in the bottom tab bar below lg */}
                            <Link href="/cart" aria-label={`Keranjang, ${cartCount} barang`} className="relative hidden lg:flex w-9 h-9 items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface transition-colors">
                                <Icon d={icons.cart} />
                                <CartBadge count={cartCount} className="top-0.5 right-0.5" />
                            </Link>
                            <Link href="/user/profile" aria-label="Akun" className="hidden lg:flex w-9 h-9 items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface transition-colors">
                                <Icon d={icons.user} />
                            </Link>
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                aria-label="Menu"
                                aria-expanded={isMobileMenuOpen}
                                className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
                            >
                                <Icon d="M4 6h16M4 12h16M4 18h16" />
                            </button>
                        </div>
                    </div>
                    <MobileSearch />
                    {isMobileMenuOpen && (
                        <div className="md:hidden border-t border-border py-3 flex flex-col gap-3">
                            {navLinks.map((l) => (
                                <Link key={l.href} href={l.href} className={linkClass(l.href)}>{l.label}</Link>
                            ))}
                        </div>
                    )}
                </div>
            </nav>

            {/* Phones: clear the header (56px row + 52px search). md: and up pages keep their own top offset. */}
            <main className="pt-[108px] md:pt-0">{children}</main>

            <footer className="border-t border-border bg-deep">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-16">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5 sm:gap-12">
                        <div className="col-span-2 sm:col-span-1">
                            <BrandLogo variant="horizontal" size="lg" className="h-9 sm:h-12 w-auto" />
                            <p className="text-text-muted text-xs mt-2 sm:mt-3 sm:mb-4" lang="ja">{BRAND.kana}</p>
                            <p className="hidden sm:block text-text-secondary text-sm leading-relaxed max-w-60">
                                Pod system, box mod, disposable dan RDA dari produsen resmi.
                            </p>
                        </div>
                        <FooterList title="Tautan" items={[['/', 'Beranda'], ['/shop', 'Toko'], ['/about', 'Tentang kami'], ['/contact', 'Kontak']]} />
                        <FooterList
                            title="Kategori"
                            items={[
                                ['/shop/devices/pod-system', 'Pod System'],
                                ['/shop/devices/box-mod', 'Box Mod'],
                                ['/shop/devices/disposable', 'Disposable'],
                                ['/shop/accessories', 'Aksesoris'],
                            ]}
                        />
                        <div className="col-span-2 sm:col-span-1">
                            <h4 className="text-text-primary font-medium text-sm mb-3 sm:mb-4">Kontak</h4>
                            <ul className="space-y-2 sm:space-y-3 text-text-secondary text-sm">
                                <li>{STORE.email}</li>
                                {STORE.whatsapp && <li className="tabular-nums">+{STORE.whatsapp}</li>}
                                <li>{STORE.address}</li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-border mt-5 pt-4 sm:mt-12 sm:pt-8">
                        <p className="text-text-muted text-xs sm:text-sm">© 2026 {BRAND.name}. Hak cipta dilindungi.</p>
                    </div>
                </div>
            </footer>

            {/* Phone and tablet tab bar */}
            <nav aria-label="Navigasi utama" className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-dark/95 backdrop-blur-md border-t border-border pb-[env(safe-area-inset-bottom)]">
                <ul className="grid grid-cols-4 h-14">
                    {tabs.map((t) => {
                        const on = t.active;
                        return (
                            <li key={t.href}>
                                <Link
                                    href={t.href}
                                    aria-current={on ? 'page' : undefined}
                                    aria-label={t.badge ? `${t.label}, ${t.badge} barang` : undefined}
                                    className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] transition-colors ${on ? 'text-primary' : 'text-text-secondary hover:text-text-primary'}`}
                                >
                                    <span className="relative">
                                        <Icon d={t.icon} className="w-5 h-5" />
                                        <CartBadge count={t.badge ?? 0} className="-top-1.5 -right-2.5" />
                                    </span>
                                    {t.label}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </div>
    );
}

function FooterList({ title, items }) {
    return (
        <div>
            <h4 className="text-text-primary font-medium text-sm mb-3 sm:mb-4">{title}</h4>
            <ul className="space-y-2 sm:space-y-3">
                {items.map(([href, label]) => (
                    <li key={label}>
                        <Link href={href} className="text-text-secondary text-sm hover:text-text-primary transition-colors">{label}</Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
