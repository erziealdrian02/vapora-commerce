import { Head } from '@inertiajs/react';
import { useState } from 'react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';
import { STORE, storeLinks } from '@/config/brand';

// Phones get compact base classes; md: restores the desktop layout as it was.
const label = 'text-primary text-[11px] font-medium mb-1 md:text-sm md:uppercase md:tracking-widest md:mb-3';
const h2 = 'text-lg font-semibold text-text-primary md:text-3xl md:font-bold';
const btn = 'inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors';

const stats = [
    ['50K+', 'Pelanggan'],
    ['200+', 'Produk'],
    ['15+', 'Merek'],
    ['4.9', 'Rating'],
];

const gallery = ['/img/hero.png', '/img/hero-2.png', '/img/product-boxmod.png', '/img/product-pod.png'];

function InstagramIcon({ className }) {
    return (
        <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" /></svg>
    );
}

export default function About() {
    const [storyOpen, setStoryOpen] = useState(false);

    return (
        <VapeStoreLayout>
            <Head title="Tentang Kami" />

            {/* Hero */}
            <section className="pt-4 pb-3 md:pt-32 md:pb-24">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="max-w-2xl">
                        <p className={label}>Profil toko</p>
                        <h1 className="text-2xl font-semibold text-text-primary leading-tight mb-2 tracking-tight md:text-5xl md:font-bold md:mb-6">
                            Tentang <span className="md:block">Lunar Vape</span>
                        </h1>
                        <p className="text-text-secondary text-sm leading-relaxed line-clamp-3 md:text-lg md:line-clamp-none">
                            Sejak 2020 kami menjual perangkat, liquid dan aksesoris vape dari produsen resmi. Barang asli, layanan jelas.
                        </p>
                    </div>
                </div>
            </section>

            {/* Story; on phones the stats sit between the photo and the text */}
            <section className="pb-8 md:py-24 md:border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="grid lg:grid-cols-2 gap-4 md:gap-16 items-center">
                        <div>
                            <img src="/img/hero.png" alt="Etalase Lunar Vape" className="w-full aspect-[16/9] object-cover rounded-xl md:aspect-auto md:rounded-2xl" />
                        </div>
                        <dl className="md:hidden grid grid-cols-4 gap-1 rounded-xl border border-border bg-surface py-3 text-center">
                            {stats.map(([value, name]) => (
                                <div key={name} className="flex flex-col-reverse gap-0.5 px-1">
                                    <dt className="text-[11px] leading-tight text-text-secondary">{name}</dt>
                                    <dd className="text-lg font-semibold text-text-primary tabular-nums">{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <div>
                            <p className={label}>Cerita kami</p>
                            <h2 className={`${h2} mb-2 md:mb-6`}>Dari vaper, untuk vaper</h2>
                            <p className="text-text-secondary text-sm leading-relaxed md:text-base md:mb-6">
                                Berawal dari toko online kecil, sekarang kami melayani lebih dari 50 ribu vaper. Tim kami mencoba sendiri setiap produk sebelum masuk etalase.
                            </p>
                            <p id="story-more" className={`${storyOpen ? 'mt-2' : 'hidden'} md:mt-0 md:block text-text-secondary text-sm leading-relaxed md:text-base`}>
                                Kami mengutamakan keterbukaan, kualitas dan komunitas. Setiap perangkat yang kami jual dijamin asli, bergaransi, dan didukung tim yang paham produknya.
                            </p>
                            <button
                                type="button"
                                onClick={() => setStoryOpen(!storyOpen)}
                                aria-expanded={storyOpen}
                                aria-controls="story-more"
                                className="md:hidden mt-1 py-1 text-sm font-medium text-primary"
                            >
                                {storyOpen ? 'Tutup' : 'Baca selengkapnya'}
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Vision & Mission */}
            <section className="py-8 md:py-24 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="grid grid-cols-2 gap-2 md:gap-10">
                        <div className="bg-surface border border-border rounded-xl p-3 md:rounded-2xl md:p-10">
                            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center mb-2 md:w-11 md:h-11 md:rounded-xl md:mb-6">
                                <svg className="w-4 h-4 text-primary md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            </div>
                            <h3 className="text-text-primary font-semibold text-sm mb-1 md:font-bold md:text-xl md:mb-4">Visi</h3>
                            <p className="text-text-secondary text-xs leading-relaxed line-clamp-3 md:text-base md:line-clamp-none">
                                Toko vape rujukan untuk produk asli.
                            </p>
                        </div>
                        <div className="bg-surface border border-border rounded-xl p-3 md:rounded-2xl md:p-10">
                            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center mb-2 md:w-11 md:h-11 md:rounded-xl md:mb-6">
                                <svg className="w-4 h-4 text-primary md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                            </div>
                            <h3 className="text-text-primary font-semibold text-sm mb-1 md:font-bold md:text-xl md:mb-4">Misi</h3>
                            <p className="text-text-secondary text-xs leading-relaxed line-clamp-3 md:text-base md:line-clamp-none">
                                Barang asli, info jujur, layanan cepat.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Instagram */}
            <section className="py-8 md:py-24 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-3 md:mb-10 gap-4">
                        <div>
                            <p className={label}>Ikuti kami</p>
                            <h2 className={h2}>Gabung komunitas</h2>
                        </div>
                        <a href={storeLinks.instagram} target="_blank" rel="noopener noreferrer" className="hidden md:inline-flex items-center gap-2 text-text-primary font-medium hover:text-primary transition-colors">
                            <InstagramIcon className="w-5 h-5" />
                            @{STORE.instagram}
                        </a>
                    </div>
                    <div className="scroll-slider flex gap-2 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible">
                        {gallery.map((src) => (
                            <a key={src} href={storeLinks.instagram} target="_blank" rel="noopener noreferrer" className="group relative w-[120px] shrink-0 snap-start aspect-square rounded-xl overflow-hidden bg-dark md:w-auto md:rounded-2xl">
                                <img src={src} alt={`Unggahan Instagram @${STORE.instagram}`} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                <div className="absolute inset-0 bg-dark/60 opacity-0 group-hover:opacity-100 transition-opacity hidden md:flex items-center justify-center">
                                    <InstagramIcon className="w-8 h-8 text-text-primary" />
                                </div>
                            </a>
                        ))}
                    </div>
                    <a href={storeLinks.instagram} target="_blank" rel="noopener noreferrer" className={`${btn} md:hidden mt-3 w-full bg-raised border border-border text-text-primary hover:bg-border`}>
                        <InstagramIcon className="w-4 h-4" />
                        Ikuti di Instagram
                        <span className="text-text-muted font-normal">@{STORE.instagram}</span>
                    </a>
                </div>
            </section>

            {/* Store location; on phones the address card sits under the map */}
            <section className="py-8 md:py-24 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="mb-3 md:mb-10 md:text-center">
                        <p className={label}>Lokasi</p>
                        <h2 className={h2}>Kunjungi toko kami</h2>
                    </div>
                    <div className="relative md:bg-surface md:border md:border-border md:p-2 md:rounded-3xl md:overflow-hidden md:shadow-2xl md:h-[400px]">
                        <div className="aspect-video overflow-hidden rounded-xl border border-border bg-surface md:aspect-auto md:h-full md:rounded-2xl md:border-0">
                            <iframe
                                src={storeLinks.mapEmbed}
                                title={`Peta lokasi ${STORE.name}`}
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                className="rounded-xl md:rounded-2xl w-full h-full grayscale opacity-80 contrast-125 saturate-50 mix-blend-screen"
                            ></iframe>
                        </div>
                        <div className="hidden md:block absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-surface to-transparent pointer-events-none rounded-t-2xl"></div>
                        <div className="hidden md:block absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface to-transparent pointer-events-none rounded-b-2xl"></div>
                        <div className="hidden md:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-surface to-transparent pointer-events-none rounded-l-2xl"></div>
                        <div className="hidden md:block absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-surface to-transparent pointer-events-none rounded-r-2xl"></div>

                        <div className="mt-2 bg-surface border border-border p-4 rounded-xl md:absolute md:bottom-8 md:left-8 md:mt-0 md:p-5 md:shadow-2xl md:max-w-[280px]">
                            <div className="hidden md:flex w-8 h-8 bg-primary/10 rounded-lg items-center justify-center mb-3">
                                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            </div>
                            <h3 className="text-text-primary font-semibold text-sm mb-0.5 md:font-bold md:text-lg md:mb-1">{STORE.name}</h3>
                            <p className="text-text-secondary text-sm">{STORE.address}</p>
                            <p className="md:hidden mt-1 text-xs text-text-muted">Jam buka: {STORE.hours}</p>
                            <div className="md:hidden mt-3 grid grid-cols-2 gap-2">
                                <a href={storeLinks.directions} target="_blank" rel="noopener noreferrer" className={`${btn} bg-primary text-on-primary hover:bg-primary-hover`}>
                                    Petunjuk arah
                                </a>
                                {storeLinks.whatsapp ? (
                                    <a href={storeLinks.whatsapp} target="_blank" rel="noopener noreferrer" className={`${btn} bg-raised border border-border text-text-primary hover:bg-border`}>
                                        Chat WhatsApp
                                    </a>
                                ) : (
                                    // TODO(data asli): fill STORE.whatsapp in config/brand.js
                                    <span aria-disabled="true" title="Nomor WhatsApp belum diisi" className={`${btn} bg-raised border border-border text-text-muted cursor-not-allowed`}>
                                        Chat WhatsApp
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats (desktop; phones show them under the photo) */}
            <section className="hidden md:block py-24 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        {stats.map(([value, name]) => (
                            <div key={name} className="text-center">
                                <div className="text-3xl font-bold text-text-primary mb-1">{value}</div>
                                <div className="text-text-secondary text-sm">{name}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </VapeStoreLayout>
    );
}
