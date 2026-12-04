import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { useCart } from '../Contexts/CartContext';
import BrandLogo from '@/Components/BrandLogo';
import { BRAND } from '@/config/brand';

const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/shop', label: 'Shop' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
];

export default function VapeStoreLayout({ children }) {
    const { getCartItemCount } = useCart();
    const { url } = usePage();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const cartCount = getCartItemCount();

    const isActive = (href) => (href === '/' ? url === '/' : url.startsWith(href));
    const linkClass = (href) =>
        `text-sm transition-colors ${isActive(href) ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'}`;

    return (
        <div className="text-text-primary min-h-screen font-sans bg-dark">
            <nav className="fixed top-0 w-full z-50 bg-dark/90 backdrop-blur-md border-b border-border">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="flex items-center justify-between h-16">
                        <Link href="/" aria-label={`${BRAND.name}, home`} className="flex items-center shrink-0">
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
                            <Link href="/cart" aria-label={`Cart, ${cartCount} items`} className="relative w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface transition-colors">
                                <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                                </svg>
                                {cartCount > 0 && (
                                    <span className="absolute top-0.5 right-0.5 min-w-4 h-4 px-1 bg-primary text-on-primary text-[11px] font-medium tabular-nums rounded-full flex items-center justify-center">
                                        {cartCount}
                                    </span>
                                )}
                            </Link>
                            <Link href="/user/profile" aria-label="Account" className="w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface transition-colors">
                                <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </Link>
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                aria-label="Menu"
                                aria-expanded={isMobileMenuOpen}
                                className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
                            >
                                <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    {isMobileMenuOpen && (
                        <div className="md:hidden border-t border-border py-4 flex flex-col gap-3">
                            {navLinks.map((l) => (
                                <Link key={l.href} href={l.href} className={linkClass(l.href)}>{l.label}</Link>
                            ))}
                        </div>
                    )}
                </div>
            </nav>

            <main>{children}</main>

            <footer className="border-t border-border bg-deep">
                <div className="max-w-6xl mx-auto px-6 py-16">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12">
                        <div>
                            <BrandLogo variant="horizontal" size="lg" />
                            <p className="text-text-muted text-xs mt-3 mb-4" lang="ja">{BRAND.kana}</p>
                            <p className="text-text-secondary text-sm leading-relaxed max-w-60">
                                Pod systems, box mods, disposables and RDAs from authorized manufacturers.
                            </p>
                        </div>
                        <FooterList title="Quick links" items={[['/', 'Home'], ['/shop', 'Shop'], ['/about', 'About us'], ['/contact', 'Contact']]} />
                        <FooterList title="Categories" items={[['/shop', 'Pod systems'], ['/shop', 'Box mods'], ['/shop', 'Disposables'], ['/shop', 'Accessories']]} />
                        <div>
                            <h4 className="text-text-primary font-medium text-sm mb-4">Contact</h4>
                            <ul className="space-y-3 text-text-secondary text-sm">
                                <li>hello@vaporix.com</li>
                                <li className="tabular-nums">+1 (555) 123-4567</li>
                                <li>Neo Tokyo District, Block 7</li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-border mt-12 pt-8">
                        <p className="text-text-muted text-sm">© 2026 {BRAND.name}. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function FooterList({ title, items }) {
    return (
        <div>
            <h4 className="text-text-primary font-medium text-sm mb-4">{title}</h4>
            <ul className="space-y-3">
                {items.map(([href, label]) => (
                    <li key={label}>
                        <Link href={href} className="text-text-secondary text-sm hover:text-text-primary transition-colors">{label}</Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
