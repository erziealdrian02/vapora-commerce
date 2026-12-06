import { Head } from '@inertiajs/react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';

export default function About() {
    return (
        <VapeStoreLayout>
            <Head title="About" />

            {/* Hero */}
            <section className="pt-4 md:pt-32 pb-24">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="max-w-2xl">
                        <p className="text-primary text-sm font-medium uppercase tracking-widest mb-3">About Us</p>
                        <h1 className="text-4xl sm:text-5xl font-bold text-text-primary leading-tight mb-6 tracking-tight">
                            Redefining the<br />Vaping Standard
                        </h1>
                        <p className="text-text-secondary text-lg leading-relaxed">
                            Founded in 2020, Lunar Vape was born from a simple idea: vapers deserve better. Better devices, better service, better experience. We curate only the finest vaping products from trusted manufacturers worldwide.
                        </p>
                    </div>
                </div>
            </section>

            {/* Story */}
            <section className="py-24 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <img src="/img/hero.png" alt="Our Story" className="rounded-2xl w-full" />
                        </div>
                        <div>
                            <p className="text-primary text-sm font-medium uppercase tracking-widest mb-3">Our Story</p>
                            <h2 className="text-3xl font-bold text-text-primary mb-6">Built by Vapers, for Vapers</h2>
                            <p className="text-text-secondary leading-relaxed mb-6">
                                What started as a small online store has grown into one of the most trusted vape retailers. Our team of experienced vapers personally tests every product before it makes it to our shelves.
                            </p>
                            <p className="text-text-secondary leading-relaxed">
                                We believe in transparency, quality, and community. Every device we sell comes with our seal of authenticity, comprehensive warranty, and the backing of our expert support team.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Vision & Mission */}
            <section className="py-24 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="grid md:grid-cols-2 gap-10">
                        <div className="bg-surface border border-border rounded-2xl p-8 md:p-10">
                            <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            </div>
                            <h3 className="text-text-primary font-bold text-xl mb-4">Our Vision</h3>
                            <p className="text-text-secondary leading-relaxed">
                                To become the global standard for premium vaping products and services, setting benchmarks in quality, innovation, and customer experience that the industry follows.
                            </p>
                        </div>
                        <div className="bg-surface border border-border rounded-2xl p-8 md:p-10">
                            <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                            </div>
                            <h3 className="text-text-primary font-bold text-xl mb-4">Our Mission</h3>
                            <p className="text-text-secondary leading-relaxed">
                                To provide vapers with authentic, high-quality products backed by expert knowledge and exceptional customer service. We make premium vaping accessible to everyone.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Instagram Feed */}
            <section className="py-24 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                        <div>
                            <p className="text-primary text-sm font-medium uppercase tracking-widest mb-3">Follow Us</p>
                            <h2 className="text-3xl font-bold text-text-primary">Join the Community</h2>
                        </div>
                        <a href="#" className="inline-flex items-center gap-2 text-text-primary font-medium hover:text-primary transition-colors">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" /></svg>
                            @vaporix.official
                        </a>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <a href="#" className="group relative aspect-square rounded-2xl overflow-hidden bg-dark">
                            <img src="/img/hero.png" alt="Instagram Post" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-dark/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204... (shortened icon paths manually to avoid bloat, actually let me keep them short)" /></svg>
                            </div>
                        </a>
                        <a href="#" className="group relative aspect-square rounded-2xl overflow-hidden bg-dark">
                            <img src="/img/hero-2.png" alt="Instagram Post" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        </a>
                        <a href="#" className="group relative aspect-square rounded-2xl overflow-hidden bg-dark">
                            <img src="/img/product-boxmod.png" alt="Instagram Post" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        </a>
                        <a href="#" className="group relative aspect-square rounded-2xl overflow-hidden bg-dark">
                            <img src="/img/product-pod.png" alt="Instagram Post" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        </a>
                    </div>
                </div>
            </section>

            {/* Map Store Locator */}
            <section className="py-24 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="mb-10 text-center">
                        <p className="text-primary text-sm font-medium uppercase tracking-widest mb-3">Our Location</p>
                        <h2 className="text-3xl font-bold text-text-primary">Visit Our Flagship Store</h2>
                    </div>
                    <div className="bg-surface border border-border p-2 rounded-3xl overflow-hidden shadow-2xl relative h-[400px]">
                        <iframe 
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15865.717614050962!2d106.8286!3d-6.1754!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f5d2e764b12d%3A0x3d2ad6e1e0e9bcc8!2sMonumen%20Nasional!5e0!3m2!1sid!2sid!4v1700000000000!5m2!1sid!2sid" 
                            width="100%" 
                            height="100%" 
                            style={{ border: 0 }} 
                            allowFullScreen="" 
                            loading="lazy" 
                            referrerPolicy="no-referrer-when-downgrade"
                            className="rounded-2xl w-full h-full grayscale opacity-80 contrast-125 saturate-50 mix-blend-screen"
                        ></iframe>
                        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-surface to-transparent pointer-events-none rounded-t-2xl"></div>
                        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface to-transparent pointer-events-none rounded-b-2xl"></div>
                        <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-surface to-transparent pointer-events-none rounded-l-2xl"></div>
                        <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-surface to-transparent pointer-events-none rounded-r-2xl"></div>
                        
                        <div className="absolute bottom-8 left-8 bg-surface border border-border p-5 rounded-xl shadow-2xl max-w-[280px]">
                            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center mb-3">
                                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            </div>
                            <h3 className="text-text-primary font-bold text-lg mb-1">Lunar Vape Tokyo</h3>
                            <p className="text-text-secondary text-sm">Neo Tokyo District, Block 7, Sector 12</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="py-24 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-text-primary mb-1">50K+</div>
                            <div className="text-text-secondary text-sm">Happy Customers</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-text-primary mb-1">200+</div>
                            <div className="text-text-secondary text-sm">Products</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-text-primary mb-1">15+</div>
                            <div className="text-text-secondary text-sm">Brand Partners</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-text-primary mb-1">4.9</div>
                            <div className="text-text-secondary text-sm">Average Rating</div>
                        </div>
                    </div>
                </div>
            </section>
        </VapeStoreLayout>
    );
}
