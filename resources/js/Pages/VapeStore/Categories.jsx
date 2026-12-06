import { Head, Link } from '@inertiajs/react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';
import { useStoreProducts, useTable } from '@/mock/db';
import { categoryTree, shopPath } from '@/lib/catalog';

// categories.icon -> outline icon (24px grid). Unknown keys fall back to `default`.
const ICONS = {
    device: 'M9 2h6a2 2 0 012 2v16a2 2 0 01-2 2H9a2 2 0 01-2-2V4a2 2 0 012-2zM10 6h4M12 17h.01',
    atomizer: 'M9 3h6v3H9zM7 6h10v4H7zM8 10h8v9a2 2 0 01-2 2h-4a2 2 0 01-2-2v-9zM11 14h2',
    liquid: 'M10 2h4v3h-4zM8 5h8l1 3v11a2 2 0 01-2 2H9a2 2 0 01-2-2V8l1-3zM9 12h6',
    accessory: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 100 8 4 4 0 000-8z',
    pod: 'M8 3h8l1 4v12a2 2 0 01-2 2H9a2 2 0 01-2-2V7l1-4zM10 9h4M12 15h.01',
    mod: 'M6 4h12a1 1 0 011 1v15a1 1 0 01-1 1H6a1 1 0 01-1-1V5a1 1 0 011-1zM9 8h6v4H9zM10 16h4',
    kit: 'M5 8h8v13H5zM8 4h2v4H8zM15 11h4v10h-4zM16 8h2v3h-2zM7 12h4',
    disposable: 'M10 2h4l1 3v15a2 2 0 01-2 2h-2a2 2 0 01-2-2V5l1-3zM10 9h4M12 17h.01',
    rda: 'M8 3h8v3H8zM6 6h12v5H6zM9 11h6v6a3 3 0 01-6 0v-6zM12 20v2',
    tank: 'M9 2h6v3H9zM7 5h10v4H7zM8 9h8v10a2 2 0 01-2 2h-4a2 2 0 01-2-2V9zM10 13h4',
    coil: 'M6 8c0-2 2-3 3-3s3 1 3 3-2 3-3 3-3 1-3 3 2 3 3 3 3-1 3-3M12 8c0-2 2-3 3-3s3 1 3 3-2 3-3 3',
    battery: 'M9 2h6v2H9zM7 4h10v17a1 1 0 01-1 1H8a1 1 0 01-1-1V4zM10 10l-1 4h3l-1 4',
    charger: 'M9 2v4M15 2v4M7 6h10v5a5 5 0 01-10 0V6zM12 16v6',
    default: 'M4 6a2 2 0 012-2h4v6H4V6zM14 4h4a2 2 0 012 2v4h-6V4zM4 14h6v6H6a2 2 0 01-2-2v-4zM14 14h6v4a2 2 0 01-2 2h-4v-6z',
};

function Icon({ name, className = 'w-6 h-6' }) {
    return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <path d={ICONS[name] ?? ICONS.default} />
        </svg>
    );
}

/** /categories: every group with its sub-categories and product counts (the phone tab bar's "Kategori"). */
export default function Categories() {
    const products = useStoreProducts();
    const tree = categoryTree(useTable('categories'), products);

    return (
        <VapeStoreLayout>
            <Head title="Kategori" />
            <section className="pt-4 md:pt-28 pb-6 md:pb-24">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <h1 className="text-xl md:text-3xl font-bold text-text-primary">Kategori</h1>

                    {/* Groups at a glance */}
                    <div className="grid grid-cols-4 gap-2 mt-4">
                        {tree.map((g) => (
                            <a key={g.id} href={`#${g.slug}`} className="flex flex-col items-center gap-1.5 rounded-xl bg-surface border border-border px-1 py-3 text-center hover:border-text-muted/40 transition-colors">
                                <span className="w-10 h-10 rounded-full bg-raised flex items-center justify-center text-primary"><Icon name={g.icon} className="w-5 h-5" /></span>
                                <span className="text-xs text-text-primary leading-tight">{g.name}</span>
                                <span className="text-[11px] text-text-muted tabular-nums">{g.count} produk</span>
                            </a>
                        ))}
                    </div>

                    {tree.map((g) => (
                        <section key={g.id} id={g.slug} className="mt-6 scroll-mt-32 md:scroll-mt-24">
                            <div className="flex items-center justify-between mb-2">
                                <h2 className="text-base font-medium text-text-primary">{g.name}</h2>
                                {g.count > 0 && <Link href={shopPath(g, null)} className="text-xs text-primary hover:underline">Lihat semua</Link>}
                            </div>
                            {g.children.length === 0 ? (
                                <Link href={shopPath(g, null)} className="text-sm text-text-secondary hover:text-text-primary">Lihat produk {g.name}</Link>
                            ) : (
                                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                                    {g.children.map((c) => (
                                        <Link
                                            key={c.id}
                                            href={shopPath(g, c)}
                                            className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-3 text-center transition-colors ${c.count ? 'bg-surface border-border hover:border-text-muted/40' : 'bg-dark border-border/60'}`}
                                        >
                                            <Icon name={c.icon} className={`w-6 h-6 ${c.count ? 'text-text-secondary' : 'text-text-muted/50'}`} />
                                            <span className={`text-xs leading-tight ${c.count ? 'text-text-primary' : 'text-text-muted'}`}>{c.name}</span>
                                            <span className="text-[11px] text-text-muted tabular-nums">{c.count} produk</span>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>
                    ))}
                </div>
            </section>
        </VapeStoreLayout>
    );
}
