import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { useCart } from '../Contexts/CartContext';

export default function VapeStoreLayout({ children }) {
    const { getCartItemCount } = useCart();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const cartCount = getCartItemCount();

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    return (
        <div className="text-text-primary min-h-screen font-sans bg-dark">
            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 bg-dark/80 backdrop-blur-md border-b border-border">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="flex items-center justify-between h-16">
                        <Link href="/" className="flex items-center gap-2.5">
                            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                                </svg>
                            </div>
                            <span className="text-lg font-bold text-text-primary tracking-tight">VAPORIX</span>
                        </Link>
                        <div className="hidden md:flex items-center gap-8">
                            <Link href="/" className="text-text-primary text-sm font-medium hover:text-text-primary transition-colors">Home</Link>
                            <Link href="/shop" className="text-text-secondary text-sm hover:text-text-primary transition-colors">Shop</Link>
                            <Link href="/about" className="text-text-secondary text-sm hover:text-text-primary transition-colors">About</Link>
                            <Link href="/contact" className="text-text-secondary text-sm hover:text-text-primary transition-colors">Contact</Link>
                        </div>
                        <div className="flex items-center gap-4">
                            <Link href="/cart" className="relative group">
                                <svg className="w-5 h-5 text-text-secondary group-hover:text-text-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                                </svg>
                                {cartCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-primary text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                                        {cartCount}
                                    </span>
                                )}
                            </Link>
                            <Link href="/user/profile" className="relative group">
                                <svg className="w-5 h-5 text-text-secondary group-hover:text-text-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </Link>
                            <button onClick={toggleMobileMenu} className="md:hidden text-text-secondary hover:text-text-primary">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    {isMobileMenuOpen && (
                        <div className="md:hidden pb-4 border-t border-border mt-2 pt-4">
                            <div className="flex flex-col gap-3">
                                <Link href="/" className="text-text-primary text-sm font-medium">Home</Link>
                                <Link href="/shop" className="text-text-secondary text-sm">Shop</Link>
                                <Link href="/about" className="text-text-secondary text-sm">About</Link>
                                <Link href="/contact" className="text-text-secondary text-sm">Contact</Link>
                            </div>
                        </div>
                    )}
                </div>
            </nav>

            {/* Main Content */}
            <main>
                {children}
            </main>

            {/* Footer */}
            <footer className="border-t border-border mt-auto">
                <div className="max-w-6xl mx-auto px-6 py-16">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12">
                        <div>
                            <div className="flex items-center gap-2.5 mb-4">
                                <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
                                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                                    </svg>
                                </div>
                                <span className="text-lg font-bold text-text-primary">VAPORIX</span>
                            </div>
                            <p className="text-text-secondary text-sm leading-relaxed">Premium devices and accessories for discerning vapers.</p>
                        </div>
                        <div>
                            <h4 className="text-text-primary font-semibold text-sm mb-4">Quick Links</h4>
                            <ul className="space-y-2.5">
                                <li><Link href="/" className="text-text-secondary text-sm hover:text-text-primary transition-colors">Home</Link></li>
                                <li><Link href="/shop" className="text-text-secondary text-sm hover:text-text-primary transition-colors">Shop</Link></li>
                                <li><Link href="/about" className="text-text-secondary text-sm hover:text-text-primary transition-colors">About Us</Link></li>
                                <li><Link href="/contact" className="text-text-secondary text-sm hover:text-text-primary transition-colors">Contact</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-text-primary font-semibold text-sm mb-4">Categories</h4>
                            <ul className="space-y-2.5">
                                <li><Link href="/shop" className="text-text-secondary text-sm hover:text-text-primary transition-colors">Pod Systems</Link></li>
                                <li><Link href="/shop" className="text-text-secondary text-sm hover:text-text-primary transition-colors">Box Mods</Link></li>
                                <li><Link href="/shop" className="text-text-secondary text-sm hover:text-text-primary transition-colors">Disposables</Link></li>
                                <li><Link href="/shop" className="text-text-secondary text-sm hover:text-text-primary transition-colors">Accessories</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-text-primary font-semibold text-sm mb-4">Contact</h4>
                            <ul className="space-y-2.5">
                                <li className="text-text-secondary text-sm">hello@vaporix.com</li>
                                <li className="text-text-secondary text-sm">+1 (555) 123-4567</li>
                                <li className="text-text-secondary text-sm">Neo Tokyo District, Block 7</li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-border mt-12 pt-8">
                        <p className="text-text-secondary text-sm">© 2026 VAPORIX. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
