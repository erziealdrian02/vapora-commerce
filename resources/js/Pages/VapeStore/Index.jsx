import { Head, Link } from '@inertiajs/react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';
import CompactProductCard from '@/Components/CompactProductCard';
import { products } from '@/data/products';

export default function Index() {
    const featuredProducts = products.slice(0, 6);

    return (
        <VapeStoreLayout>
            <Head title="Premium Vape Store" />

            {/* Hero Slider */}
            <section className="pt-28 pb-12 lg:pt-36 lg:pb-16 overflow-hidden">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="scroll-slider flex gap-6 pb-6">
                        {/* Slide 1 */}
                        <div className="w-full flex-shrink-0 bg-surface border border-border rounded-3xl overflow-hidden shadow-2xl relative">
                            <div className="grid lg:grid-cols-2 lg:h-[450px] items-center">
                                <div className="p-8 lg:p-14 z-10">
                                    <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-[11px] font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full mb-5">
                                        <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></span>
                                        The Future of Vaping
                                    </div>
                                    <h1 className="text-4xl sm:text-5xl lg:text-5xl font-extrabold text-text-primary leading-[1.1] mb-4 tracking-tight">
                                        Elevate Your<br />
                                        <span className="text-primary">Vaping Experience</span>
                                    </h1>
                                    <p className="text-text-secondary text-sm md:text-base leading-relaxed mb-8 max-w-sm">
                                        Cutting-edge vape technology crafted for performance enthusiasts. Premium devices, exceptional flavor.
                                    </p>
                                    <div className="flex flex-wrap gap-4">
                                        <Link href="/shop" className="bg-primary text-white text-sm font-semibold px-7 py-3 rounded-xl hover:bg-primary-hover transition-all duration-200">
                                            Shop Now
                                        </Link>
                                        <div className="flex items-center gap-6 ml-4">
                                            <div className="text-center">
                                                <div className="text-lg font-bold text-text-primary">50K+</div>
                                                <div className="text-text-secondary text-[10px] uppercase">Vapers</div>
                                            </div>
                                            <div className="w-px h-8 bg-border"></div>
                                            <div className="text-center">
                                                <div className="text-lg font-bold text-text-primary">4.9★</div>
                                                <div className="text-text-secondary text-[10px] uppercase">Rating</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="h-64 lg:h-full relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/80 to-transparent z-10 hidden lg:block"></div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/80 to-transparent z-10 lg:hidden"></div>
                                    <img src="/img/hero.png" alt="Premium Vape Device" className="w-full h-full object-cover object-center lg:object-right mix-blend-lighten" />
                                </div>
                            </div>
                        </div>

                        {/* Slide 2 */}
                        <div className="w-full flex-shrink-0 bg-surface border border-border rounded-3xl overflow-hidden shadow-2xl relative">
                            <div className="grid lg:grid-cols-2 lg:h-[450px] items-center">
                                <div className="p-8 lg:p-14 z-10">
                                    <div className="inline-flex items-center gap-2 bg-accent/10 text-accent text-[11px] font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full mb-5">
                                        <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse"></span>
                                        New Arrival
                                    </div>
                                    <h1 className="text-4xl sm:text-5xl lg:text-5xl font-extrabold text-text-primary leading-[1.1] mb-4 tracking-tight">
                                        Meet The<br />
                                        <span className="text-accent">Aurora Pro</span>
                                    </h1>
                                    <p className="text-text-secondary text-sm md:text-base leading-relaxed mb-8 max-w-sm">
                                        Discover the next generation of pod systems. Unmatched battery life and absolute purity of flavor in a sleek design.
                                    </p>
                                    <div className="flex flex-wrap gap-4">
                                        <Link href="/product/1" className="bg-surface border border-border text-text-primary text-sm font-semibold px-7 py-3 rounded-xl hover:border-accent hover:text-accent transition-all duration-200">
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                                <div className="h-64 lg:h-full relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/80 to-transparent z-10 hidden lg:block"></div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/80 to-transparent z-10 lg:hidden"></div>
                                    <img src="/img/hero-2.png" alt="Aurora Pro Device" className="w-full h-full object-cover object-center lg:object-center mix-blend-lighten" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Products */}
            <section className="py-20 border-t border-border">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="flex items-end justify-between mb-10">
                        <div>
                            <p className="text-primary text-sm font-medium uppercase tracking-widest mb-2">Our Collection</p>
                            <h2 className="text-2xl font-bold text-text-primary">Featured Products</h2>
                        </div>
                        <Link href="/shop" className="text-text-secondary text-sm hover:text-primary transition-colors flex items-center gap-1">
                            View All <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5l7 7-7 7" /></svg>
                        </Link>
                    </div>
                </div>
                <div className="max-w-6xl mx-auto pl-6">
                    <div className="scroll-slider flex gap-5 pb-4 pr-6">
                        {featuredProducts.map((product) => (
                            <CompactProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            </section>

            {/* Promo Banners */}
            <section className="py-20 border-t border-border overflow-hidden">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="scroll-slider flex gap-6 pb-4">
                        {/* Promo 1 */}
                        <div className="w-full sm:w-[85%] md:w-[75%] lg:w-[48%] flex-shrink-0 bg-surface border border-border rounded-2xl p-8 flex flex-col sm:flex-row items-center gap-6 relative overflow-hidden group hover:border-primary/40 transition-colors duration-300">
                            <div className="flex-1 relative z-10">
                                <span className="inline-block text-accent text-[11px] font-semibold uppercase tracking-wider mb-2">Limited Time Offer</span>
                                <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-2">
                                    <span className="text-accent">30% OFF</span> Box Mods
                                </h2>
                                <p className="text-text-secondary mb-5 text-xs sm:text-sm leading-relaxed max-w-[200px]">
                                    Upgrade your setup. Use code <span className="text-text-primary font-mono font-semibold bg-dark px-1.5 py-0.5 rounded border border-border">CYBER30</span>
                                </p>
                                <Link href="/shop" className="inline-block bg-primary text-white text-xs font-semibold px-5 py-2.5 rounded-lg hover:bg-primary-hover transition-colors duration-200">
                                    Shop Sale
                                </Link>
                            </div>
                            <div className="w-32 sm:w-40 relative z-10 group-hover:scale-105 transition-transform duration-500">
                                <img src="/img/product-boxmod.png" alt="Box Mod Promo" className="drop-shadow-2xl" />
                            </div>
                            <div className="absolute -right-16 -bottom-16 w-48 h-48 bg-accent/5 rounded-full blur-3xl"></div>
                        </div>

                        {/* Promo 2 */}
                        <div className="w-full sm:w-[85%] md:w-[75%] lg:w-[48%] flex-shrink-0 bg-surface border border-border rounded-2xl p-8 flex flex-col sm:flex-row items-center gap-6 relative overflow-hidden group hover:border-primary/40 transition-colors duration-300">
                            <div className="flex-1 relative z-10">
                                <span className="inline-block text-primary text-[11px] font-semibold uppercase tracking-wider mb-2">Starter Bundles</span>
                                <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-2">
                                    Bundle & <span className="text-primary">Save 20%</span>
                                </h2>
                                <p className="text-text-secondary mb-5 text-xs sm:text-sm leading-relaxed max-w-[200px]">
                                    Get a complete pod system bundle including your choice of 3 premium e-liquids.
                                </p>
                                <Link href="/shop" className="inline-block bg-primary text-white text-xs font-semibold px-5 py-2.5 rounded-lg hover:bg-primary-hover transition-colors duration-200">
                                    Shop Bundles
                                </Link>
                            </div>
                            <div className="w-32 sm:w-40 relative z-10 group-hover:scale-105 transition-transform duration-500">
                                <img src="/img/product-pod.png" alt="Starter Kit Promo" className="drop-shadow-2xl" />
                            </div>
                            <div className="absolute -right-16 -bottom-16 w-48 h-48 bg-primary/5 rounded-full blur-3xl"></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="py-20 border-t border-border">
                <div className="max-w-6xl mx-auto px-6 mb-8">
                    <p className="text-primary text-sm font-medium uppercase tracking-widest mb-2">Why Vaporix</p>
                    <h2 className="text-2xl font-bold text-text-primary">Why Choose Us</h2>
                </div>
                <div className="max-w-6xl mx-auto pl-6">
                    <div className="scroll-slider flex gap-5 pb-4 pr-6">
                        <div className="bg-surface border border-border rounded-2xl p-6 w-64 min-w-[256px] hover:border-primary/30 transition-colors">
                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                            <h3 className="text-text-primary font-semibold text-sm mb-1.5">100% Authentic</h3>
                            <p className="text-text-secondary text-xs leading-relaxed">Sourced directly from authorized manufacturers.</p>
                        </div>
                        <div className="bg-surface border border-border rounded-2xl p-6 w-64 min-w-[256px] hover:border-primary/30 transition-colors">
                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                            </div>
                            <h3 className="text-text-primary font-semibold text-sm mb-1.5">Fast Shipping</h3>
                            <p className="text-text-secondary text-xs leading-relaxed">Same-day dispatch on orders before 2 PM.</p>
                        </div>
                        <div className="bg-surface border border-border rounded-2xl p-6 w-64 min-w-[256px] hover:border-primary/30 transition-colors">
                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                            <h3 className="text-text-primary font-semibold text-sm mb-1.5">Best Price</h3>
                            <p className="text-text-secondary text-xs leading-relaxed">Competitive pricing with regular deals.</p>
                        </div>
                        <div className="bg-surface border border-border rounded-2xl p-6 w-64 min-w-[256px] hover:border-primary/30 transition-colors">
                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                            <h3 className="text-text-primary font-semibold text-sm mb-1.5">24/7 Support</h3>
                            <p className="text-text-secondary text-xs leading-relaxed">Expert advice available around the clock.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Newsletter */}
            <section className="py-24 border-t border-border">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="bg-surface border border-border rounded-2xl p-10 md:p-14 text-center">
                        <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-3">Stay in the Loop</h2>
                        <p className="text-text-secondary mb-8 max-w-md mx-auto">Subscribe for exclusive deals, new product launches, and vaping tips.</p>
                        <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                            <input type="email" placeholder="Enter your email" className="flex-1 bg-dark border border-border rounded-xl px-4 py-3 text-text-primary text-sm placeholder-text-secondary focus:outline-none focus:border-primary transition-colors" />
                            <button className="bg-primary text-white font-semibold px-6 py-3 rounded-xl hover:bg-primary-hover transition-colors duration-200 whitespace-nowrap text-sm">Subscribe</button>
                        </div>
                    </div>
                </div>
            </section>
        </VapeStoreLayout>
    );
}
