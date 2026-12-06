import { Head, Link } from '@inertiajs/react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';
import CompactProductCard from '@/Components/CompactProductCard';
import { useStoreProducts, useTable } from '@/mock/db';
import { categoryTree, shopPath } from '@/lib/catalog';
import { rupiah } from '@/lib/money';

// Soft edge so the photo's own backdrop melts into the panel instead of showing a hard square
const photoMask = {
    maskImage: 'radial-gradient(ellipse 70% 75% at 50% 45%, #000 55%, transparent 100%)',
    WebkitMaskImage: 'radial-gradient(ellipse 70% 75% at 50% 45%, #000 55%, transparent 100%)',
};

const btnPrimary = 'inline-flex items-center justify-center min-w-0 h-11 px-3 sm:h-12 sm:px-6 rounded-lg bg-primary text-on-primary text-sm font-medium hover:bg-primary-hover active:scale-[0.98] transition-[background-color,transform] duration-150';
const btnSecondary = 'inline-flex items-center justify-center min-w-0 h-11 px-3 sm:h-12 sm:px-6 rounded-lg bg-raised border border-border text-text-primary text-sm font-medium hover:bg-border active:scale-[0.98] transition-[background-color,transform] duration-150';
const btnSmall = 'inline-flex items-center h-9 px-3 sm:h-10 sm:px-4 rounded-lg bg-raised border border-border text-text-primary text-sm font-medium hover:bg-border transition-colors duration-150';

const reasons = [
    {
        title: '100% authentic',
        text: 'Sourced directly from authorized manufacturers',
        icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    {
        title: 'Same-day dispatch',
        text: 'Orders placed before 2 PM ship the same day',
        icon: 'M13 10V3L4 14h7v7l9-11h-7z',
    },
    {
        title: 'Competitive prices',
        text: 'Fair pricing with regular deals',
        icon: 'M7 7h.01M7 3h5a1.99 1.99 0 011.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z',
    },
];

export default function Index() {
    const products = useStoreProducts();
    const heroProduct = products[0];
    const featuredProducts = products.slice(0, 6);
    const groups = categoryTree(useTable('categories'), products).filter((g) => g.count > 0);
    return (
        <VapeStoreLayout>
            <Head title="Pod systems, box mods and RDAs" />

            {/* Hero */}
            <section className="pt-3 pb-8 md:pt-28 md:pb-20 lg:pt-32 lg:pb-24">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-5 md:gap-12 lg:gap-16 items-center">
                    <div className="min-w-0">
                        {/* Phones: category chips, swipe sideways */}
                        <nav aria-label="Kategori" className="md:hidden -mx-4 px-4 mb-4 flex gap-2 scroll-slider scroll-px-4">
                            <Link href="/shop" className="h-8 px-3 inline-flex items-center rounded-full bg-primary text-on-primary text-xs font-medium whitespace-nowrap">Semua</Link>
                            {groups.map((g) => (
                                <Link key={g.id} href={shopPath(g, null)} className="h-8 px-3 inline-flex items-center rounded-full bg-surface border border-border text-text-secondary text-xs whitespace-nowrap hover:text-text-primary">
                                    {g.name}
                                </Link>
                            ))}
                        </nav>
                        <p className="font-mono text-[11px] sm:text-xs text-text-secondary tabular-nums">
                            <span lang="ja" className="font-sans text-primary">ルナーベイプ</span> · 50K+ vapers · 4.9 average rating
                        </p>
                        <h1 className="mt-2 sm:mt-6 text-[28px] leading-[1.15] sm:text-[40px] sm:leading-[1.05] lg:text-[60px] font-medium tracking-[-0.03em] text-text-primary">
                            Vape hardware with the specs up front
                        </h1>
                        <p className="mt-3 sm:mt-6 text-sm leading-relaxed line-clamp-3 sm:line-clamp-none sm:text-lg sm:leading-[1.6] text-text-secondary max-w-md">
                            Pod systems, box mods, disposables and RDAs from authorized manufacturers. Order before 2 PM and it ships the same day.
                        </p>
                        <div className="mt-5 grid grid-cols-2 gap-2 sm:mt-10 sm:flex sm:flex-wrap sm:gap-3">
                            <Link href="/shop" className={btnPrimary}>Shop devices</Link>
                            {heroProduct && <Link href={`/product/${heroProduct.id}`} className={btnSecondary}><span className="truncate">View {heroProduct.name}</span></Link>}
                        </div>
                    </div>

                    {heroProduct && (
                    <Link
                        href={`/product/${heroProduct.id}`}
                        className="relative block aspect-[16/10] sm:aspect-[5/4] lg:aspect-auto lg:h-[520px] rounded-xl sm:rounded-2xl border border-border bg-deep overflow-hidden"
                    >
                        <img src={heroProduct.image} alt={heroProduct.name} style={photoMask} className="absolute inset-0 w-full h-full object-cover" />
                        {heroProduct.badge && (
                            <span className="absolute top-2 left-2 sm:top-4 sm:left-4 bg-dark/85 border border-border text-text-primary text-[10px] sm:text-xs px-1.5 py-0.5 sm:px-2 sm:py-1 rounded sm:rounded-md">
                                {heroProduct.badge}
                            </span>
                        )}
                        {/* Spec readout framed with the corner brackets from the logo's sign box */}
                        <div className="absolute left-2 right-2 bottom-2 sm:left-4 sm:right-4 sm:bottom-4 bg-dark/85 backdrop-blur-sm border border-border rounded-lg p-2.5 sm:p-4">
                            <Corners />
                            <div className="flex items-baseline justify-between gap-4">
                                <p className="text-sm font-medium text-text-primary truncate">{heroProduct.name}</p>
                                <p className="tabular-nums text-sm whitespace-nowrap">
                                    <span className={`font-medium ${heroProduct.originalPrice ? 'text-accent' : 'text-text-primary'}`}>{rupiah(heroProduct.price)}</span>
                                    {heroProduct.originalPrice && (
                                        <span className="ml-2 text-text-muted line-through text-xs">{rupiah(heroProduct.originalPrice)}</span>
                                    )}
                                </p>
                            </div>
                            <p className="hidden sm:block mt-2 font-mono text-xs text-text-secondary leading-5">
                                {heroProduct.specs.join(' · ')}
                            </p>
                            {/* Phones: specs as small chips on one line. Chips that don't fit wrap onto a hidden second line, so none shows cut in half. */}
                            <div className="sm:hidden mt-1.5 flex flex-wrap gap-1 max-h-[18px] overflow-hidden">
                                {heroProduct.specs.map((s) => (
                                    <span key={s} className="shrink-0 font-mono text-[10px] leading-4 px-1.5 rounded bg-raised border border-border text-text-secondary whitespace-nowrap">{s}</span>
                                ))}
                            </div>
                        </div>
                    </Link>
                    )}
                </div>
            </section>

            {/* Featured Products */}
            <section className="py-8 md:py-20 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="flex items-end justify-between mb-3 md:mb-8">
                        <h2 className="text-lg md:text-2xl font-medium text-text-primary">Featured products</h2>
                        <Link href="/shop" className="text-text-secondary text-sm hover:text-text-primary transition-colors flex items-center gap-1">
                            View all
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5l7 7-7 7" /></svg>
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4 lg:gap-6">
                        {featuredProducts.map((product) => (
                            <CompactProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            </section>

            {/* Promo Banners */}
            <section className="py-8 md:py-20 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 grid md:grid-cols-2 gap-3 md:gap-6">
                    <Promo
                        label="Limited time"
                        title={<><span className="text-accent">30% off</span> box mods</>}
                        image="/img/product-boxmod.png"
                        cta="Shop sale"
                    >
                        Use code <kbd className="font-mono text-xs text-text-primary bg-dark border border-border border-b-2 px-1.5 py-0.5 rounded">CYBER30</kbd> at checkout
                    </Promo>
                    <Promo
                        label="Starter bundles"
                        title={<>Bundle and <span className="text-accent">save 20%</span></>}
                        image="/img/product-pod.png"
                        cta="Shop bundles"
                    >
                        A complete pod system with your choice of 3 e-liquids
                    </Promo>
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="py-8 md:py-20 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <h2 className="text-lg md:text-2xl font-medium text-text-primary mb-3 md:mb-8">Why buy from Lunar Vape</h2>
                    <div className="grid sm:grid-cols-3 gap-0 sm:gap-8">
                        {reasons.map((r) => (
                            // Phones: icon beside the text, one compact row each
                            <div key={r.title} className="border-t border-border py-3 sm:py-0 sm:pt-6 grid grid-cols-[18px_1fr] gap-x-3 sm:block">
                                <svg className="w-[18px] h-[18px] text-text-muted row-span-2 mt-0.5 sm:mt-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d={r.icon} />
                                </svg>
                                <h3 className="sm:mt-4 text-text-primary font-medium text-sm">{r.title}</h3>
                                <p className="mt-0.5 sm:mt-2 text-text-secondary text-xs sm:text-sm leading-relaxed">{r.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Newsletter */}
            <section className="py-8 md:py-20 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="bg-surface border border-border rounded-xl sm:rounded-2xl p-4 sm:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8 items-center">
                        <div>
                            <h2 className="text-lg md:text-2xl font-medium text-text-primary">New devices and deals by email</h2>
                            <p className="mt-1 sm:mt-3 text-text-secondary text-sm leading-relaxed max-w-md">
                                Exclusive deals, new product launches and vaping tips
                            </p>
                        </div>
                        <form onSubmit={(e) => e.preventDefault()} className="flex gap-2 sm:gap-3">
                            <label htmlFor="newsletter-email" className="sr-only">Email</label>
                            <input
                                id="newsletter-email"
                                type="email"
                                required
                                placeholder="Email"
                                className="flex-1 min-w-0 h-11 sm:h-12 bg-dark border border-border rounded-lg px-3 sm:px-4 text-text-primary text-sm placeholder-text-muted focus:outline-none focus:ring-0 focus:border-text-muted transition-colors"
                            />
                            <button type="submit" className="h-11 px-4 sm:h-12 sm:px-6 rounded-lg bg-text-primary text-dark text-sm font-medium hover:bg-white active:scale-[0.98] transition-[background-color,transform] duration-150 whitespace-nowrap">
                                Subscribe
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </VapeStoreLayout>
    );
}

function Corners() {
    const c = 'absolute w-3 h-3 border-primary/70 pointer-events-none';
    return (
        <>
            <span className={`${c} -top-px -left-px border-t border-l rounded-tl-lg`} />
            <span className={`${c} -top-px -right-px border-t border-r rounded-tr-lg`} />
            <span className={`${c} -bottom-px -left-px border-b border-l rounded-bl-lg`} />
            <span className={`${c} -bottom-px -right-px border-b border-r rounded-br-lg`} />
        </>
    );
}

function Promo({ label, title, image, cta, children }) {
    return (
        <div className="bg-surface border border-border rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 flex items-center gap-4 sm:gap-6">
            <div className="flex-1 min-w-0">
                <p className="text-text-muted text-xs">{label}</p>
                <h3 className="mt-1 sm:mt-2 text-lg sm:text-2xl font-medium text-text-primary">{title}</h3>
                <p className="mt-1.5 sm:mt-3 text-text-secondary text-xs sm:text-sm leading-relaxed">{children}</p>
                <Link href="/shop" className={`${btnSmall} mt-3 sm:mt-6`}>{cta}</Link>
            </div>
            <img src={image} alt="" className="w-20 sm:w-36 aspect-square object-cover rounded-lg sm:rounded-xl shrink-0" />
        </div>
    );
}
