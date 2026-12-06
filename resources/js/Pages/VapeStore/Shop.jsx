import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';
import ProductCard from '@/Components/ProductCard';
import CompactProductCard from '@/Components/CompactProductCard';
import { DesktopFilters, FilterSheet } from '@/Components/ShopFilters';
import { useStoreProducts, useTable } from '@/mock/db';
import {
    SORTS, activeChips, activeCount, attributesFor, categoryTree, filterGroups, filterProducts, readState,
    resolveCategory, scopeIds, searchMatches, shopPath, soldUnits, sortProducts, stateToQuery, toSearch, emptyFilters,
} from '@/lib/catalog';

const PAGE_SIZE = 24; // "Muat lebih banyak" adds this many

const chip = (on) => `h-8 px-3 inline-flex items-center rounded-full text-xs whitespace-nowrap transition-colors ${on ? 'bg-primary text-on-primary font-medium' : 'bg-surface border border-border text-text-secondary hover:text-text-primary'}`;
const tool = (on) => `h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border text-xs whitespace-nowrap transition-colors ${on ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-surface text-text-primary'}`;

/**
 * /shop/{group?}/{sub?}?q=&brand=&price=&<attribute>=&promo=1&rating=4&stock=1&sort=
 * Category, filters and sort all live in the URL, so links can be shared and Back/refresh keep them.
 */
export default function Shop({ group: groupSlug = null, sub: subSlug = null }) {
    const { url } = usePage();
    const search = url.includes('?') ? url.slice(url.indexOf('?')) : '';
    const products = useStoreProducts();
    const categories = useTable('categories');
    const attributes = useTable('attributes');
    const categoryAttributes = useTable('category_attributes');
    const brands = useTable('brands');
    const orders = useTable('orders');

    const { group = null, sub = null, redirect, notFound } = resolveCategory(categories, groupSlug, subSlug);

    // Old links: legacy slugs (/shop/aio-system) and the earlier ?category=<name>
    const legacyName = new URLSearchParams(search).get('category');
    useEffect(() => {
        if (redirect) {
            router.visit(redirect + search, { replace: true });
        } else if (!groupSlug && legacyName) {
            const c = categories.find((x) => x.name === legacyName || x.slug === legacyName || (x.legacy_slugs ?? []).includes(legacyName));
            const rest = new URLSearchParams(search);
            rest.delete('category');
            const parent = c && categories.find((x) => x.id === c.parent_id);
            router.visit((c ? (parent ? shopPath(parent, c) : shopPath(c, null)) : '/shop') + toSearch(Object.fromEntries(rest)), { replace: true });
        }
    }, [redirect, legacyName]); // eslint-disable-line react-hooks/exhaustive-deps

    const tree = useMemo(() => categoryTree(categories, products), [categories, products]);
    const scope = scopeIds(categories, group, sub);
    const current = sub ?? group;
    const attrs = useMemo(
        () => (current ? attributesFor(current.id, { categories, attributes, categoryAttributes }) : []),
        [current?.id, categories, attributes, categoryAttributes], // eslint-disable-line react-hooks/exhaustive-deps
    );

    const inCategory = useMemo(() => products.filter((p) => !scope || scope.has(p.categoryId)), [products, current?.id, categories]); // eslint-disable-line react-hooks/exhaustive-deps
    // Brand filter lists only brands that have products here, so it stays short as the catalogue grows
    const groups = useMemo(() => {
        const used = new Set(inCategory.map((p) => p.brandSlug));
        return filterGroups({ attrs, brands: brands.filter((b) => used.has(b.slug)) });
    }, [attrs, brands, inCategory]);
    const state = useMemo(() => readState(search, groups), [search, groups]);

    const base = useMemo(() => inCategory.filter((p) => searchMatches(p, state.q)), [inCategory, state.q]);
    const sold = useMemo(() => soldUnits(orders), [orders]);
    const results = useMemo(() => sortProducts(filterProducts(base, state, groups), state.sort, { q: state.q, sold }), [base, state, groups, sold]);

    const [limit, setLimit] = useState(PAGE_SIZE);
    useEffect(() => setLimit(PAGE_SIZE), [search, current?.id]);
    const visible = results.slice(0, limit);

    const [sheetOpen, setSheetOpen] = useState(false);

    // Every change is a visit to the new URL; state is kept so the chip row and sheet don't jump
    const path = shopPath(group, sub);
    const go = (next, to = path) => router.get(to + toSearch(stateToQuery(next)), {}, { preserveState: true, preserveScroll: true });
    // Moving to another category keeps the search, price, brand, toggles and sort, and drops attribute filters
    const categoryHref = (g, s) => shopPath(g, s) + toSearch(stateToQuery({ ...state, sel: { brand: state.sel.brand ?? [] } }));

    const chips = activeChips(state, groups);
    const count = activeCount(state);

    // Keep the active category chip in view
    const chipRow = useRef(null);
    useEffect(() => {
        const row = chipRow.current;
        const el = row?.querySelector('[aria-current="page"]');
        if (row && el) row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
    }, [group?.id, sub?.id]);

    const sortTabs = [
        { id: 'terkait', label: 'Terkait', next: 'terkait' },
        { id: 'terbaru', label: 'Terbaru', next: 'terbaru' },
        { id: 'terlaris', label: 'Terlaris', next: 'terlaris' },
        // Tap Harga again to flip between low-high and high-low
        { id: 'harga', label: state.sort === 'harga-asc' ? 'Harga ↑' : state.sort === 'harga-desc' ? 'Harga ↓' : 'Harga ↕', next: state.sort === 'harga-asc' ? 'harga-desc' : 'harga-asc' },
    ];
    const tabOn = (t) => (t.id === 'harga' ? state.sort.startsWith('harga') : state.sort === t.id);

    const title = notFound ? 'Kategori tidak ditemukan' : current?.name ?? 'Semua Produk';

    return (
        <VapeStoreLayout>
            <Head title={title} />

            {/* Header */}
            <section className="pt-4 md:pt-28 pb-3 md:pb-8">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-xs md:text-sm text-text-secondary mb-1 md:mb-6">
                        <Link href="/" className="hover:text-text-primary transition-colors">Beranda</Link>
                        <span className="text-border">/</span>
                        {group ? <Link href={categoryHref(null, null)} className="hover:text-text-primary transition-colors">Toko</Link> : <span className="text-text-primary">Toko</span>}
                        {group && <><span className="text-border">/</span>{sub ? <Link href={categoryHref(group, null)} className="hover:text-text-primary transition-colors">{group.name}</Link> : <span className="text-text-primary">{group.name}</span>}</>}
                        {sub && <><span className="text-border">/</span><span className="text-text-primary">{sub.name}</span></>}
                    </nav>
                    <h1 className="text-xl md:text-3xl font-bold text-text-primary">{title}</h1>
                    <p className="hidden md:block text-text-secondary mt-2">Jelajahi perangkat, atomizer, liquid dan aksesoris dari distributor resmi.</p>
                </div>
            </section>

            {/* Main */}
            <section className="pb-4 md:pb-24">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="flex flex-col lg:flex-row gap-10">
                        {/* Sidebar (desktop). Phones and tablets use the chip row and the filter sheet. */}
                        <aside className="hidden lg:block lg:w-64 flex-shrink-0">
                            <DesktopFilters tree={tree} group={group} sub={sub} categoryHref={categoryHref} groups={groups} products={base} state={state} onChange={go} />
                        </aside>

                        {/* Products */}
                        <div className="flex-1 min-w-0">
                            {/* Phone/tablet toolbar, sticks under the header (108px with the phone search, 64px from md) */}
                            <div className="lg:hidden sticky top-[108px] md:top-16 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 bg-dark/95 backdrop-blur-md border-b border-border">
                                <div className="grid grid-cols-4" role="group" aria-label="Urutkan">
                                    {sortTabs.map((t) => (
                                        <button
                                            key={t.id}
                                            type="button"
                                            aria-pressed={tabOn(t)}
                                            onClick={() => go({ ...state, sort: t.next })}
                                            className={`h-10 text-xs border-b-2 transition-colors ${tabOn(t) ? 'border-primary text-primary font-medium' : 'border-transparent text-text-secondary hover:text-text-primary'}`}
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                </div>
                                <div className="flex items-center gap-2 py-2">
                                    <button type="button" onClick={() => setSheetOpen(true)} className={tool(count > 0)}>
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
                                        Filter
                                        {count > 0 && <span className="min-w-4 h-4 px-1 rounded-full bg-primary text-on-primary text-[10px] font-medium tabular-nums flex items-center justify-center" aria-label={`${count} filter aktif`}>{count}</span>}
                                    </button>
                                    <button type="button" aria-pressed={state.toggles.promo} onClick={() => go({ ...state, toggles: { ...state.toggles, promo: !state.toggles.promo } })} className={tool(state.toggles.promo)}>Promo</button>
                                    <button type="button" aria-pressed={state.toggles.rating} aria-label="Rating 4 ke atas" onClick={() => go({ ...state, toggles: { ...state.toggles, rating: !state.toggles.rating } })} className={tool(state.toggles.rating)}>★ 4+</button>
                                    <span className="ml-auto text-xs text-text-muted tabular-nums whitespace-nowrap">{results.length} produk</span>
                                </div>
                            </div>

                            {/* Category chips: groups first; inside a group, its sub-categories */}
                            <nav ref={chipRow} aria-label="Kategori" className="lg:hidden -mx-4 px-4 sm:-mx-6 sm:px-6 mt-3 flex gap-2 scroll-slider scroll-px-4">
                                {!group ? (
                                    <>
                                        <Link href={categoryHref(null, null)} preserveState preserveScroll aria-current="page" className={chip(true)}>Semua</Link>
                                        {tree.filter((g) => g.count > 0).map((g) => (
                                            <Link key={g.id} href={categoryHref(g, null)} preserveState preserveScroll className={chip(false)}>{g.name}</Link>
                                        ))}
                                    </>
                                ) : (
                                    <>
                                        <Link href={sub ? categoryHref(group, null) : categoryHref(null, null)} preserveState preserveScroll aria-current={sub ? undefined : 'page'} className={chip(!sub)}>
                                            ← Semua {group.name}
                                        </Link>
                                        {(tree.find((g) => g.id === group.id)?.children ?? []).filter((c) => c.count > 0 || c.id === sub?.id).map((c) => (
                                            <Link key={c.id} href={categoryHref(group, c)} preserveState preserveScroll aria-current={sub?.id === c.id ? 'page' : undefined} className={chip(sub?.id === c.id)}>{c.name}</Link>
                                        ))}
                                    </>
                                )}
                            </nav>

                            {/* Active filters, each removable */}
                            {(state.q || chips.length > 0) && (
                                <div className="lg:hidden mt-2 flex flex-wrap items-center gap-1.5">
                                    {state.q && <RemovableChip label={`“${state.q}”`} onRemove={() => go({ ...state, q: '' })} />}
                                    {chips.map((c) => <RemovableChip key={c.key} label={c.label} onRemove={() => go(c.remove(state))} />)}
                                    <button type="button" onClick={() => go({ ...emptyFilters(state), q: '' })} className="h-7 px-1 text-xs text-primary hover:underline">Hapus semua</button>
                                </div>
                            )}

                            <div className="hidden lg:flex flex-col sm:flex-row items-start sm:items-center justify-between bg-surface border border-border rounded-xl p-4 mb-8 gap-4">
                                <span className="text-text-secondary text-sm flex flex-wrap items-center gap-2">
                                    Menampilkan {results.length} produk
                                    {state.q && (
                                        <button type="button" onClick={() => go({ ...state, q: '' })} className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-raised border border-border text-text-primary text-xs" aria-label={`Hapus pencarian ${state.q}`}>
                                            untuk “{state.q}” <span aria-hidden="true">×</span>
                                        </button>
                                    )}
                                </span>
                                <div className="flex items-center gap-3">
                                    <label htmlFor="shop-sort" className="text-text-secondary text-sm">Urutkan:</label>
                                    <select
                                        id="shop-sort"
                                        value={state.sort}
                                        onChange={(e) => go({ ...state, sort: e.target.value })}
                                        className="bg-dark border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-primary cursor-pointer"
                                    >
                                        {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                                    </select>
                                </div>
                            </div>

                            {notFound ? (
                                <EmptyState title="Kategori tidak ditemukan" text="Kategori ini sudah tidak ada atau alamatnya berubah." action={<Link href="/shop" className={emptyBtn}>Lihat semua produk</Link>} />
                            ) : results.length > 0 ? (
                                <>
                                    {/* Phones: compact cards, 2 columns, 8px gap. md: and up: the original cards and grid. */}
                                    <div className="grid grid-cols-2 gap-2 md:gap-7 xl:grid-cols-3 mt-3 lg:mt-0">
                                        {visible.map((product) => [
                                            <CompactProductCard key={`c${product.id}`} product={product} className="md:hidden" />,
                                            <ProductCard key={`d${product.id}`} product={product} className="hidden md:block" />,
                                        ])}
                                    </div>
                                    {results.length > limit && (
                                        <button type="button" onClick={() => setLimit((n) => n + PAGE_SIZE)} className="mt-4 w-full h-10 rounded-lg bg-surface border border-border text-sm text-text-primary hover:bg-raised transition-colors tabular-nums">
                                            Muat lebih banyak ({results.length - limit} lagi)
                                        </button>
                                    )}
                                </>
                            ) : (
                                <EmptyState
                                    title="Produk tidak ditemukan"
                                    text={base.length ? 'Coba kurangi atau reset filter.' : 'Belum ada produk di kategori ini.'}
                                    action={(count > 0 || state.q) && <button type="button" onClick={() => go({ ...emptyFilters(state), q: '' })} className={emptyBtn}>Reset filter</button>}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <FilterSheet
                open={sheetOpen}
                onClose={() => setSheetOpen(false)}
                groups={groups}
                products={base}
                state={state}
                onApply={(next) => { setSheetOpen(false); go(next); }}
            />
        </VapeStoreLayout>
    );
}

const emptyBtn = 'inline-flex items-center mt-4 h-10 px-4 rounded-lg bg-raised border border-border text-sm text-text-primary hover:bg-border transition-colors';

function EmptyState({ title, text, action }) {
    return (
        <div className="text-center py-10 md:py-24">
            <svg className="w-10 h-10 md:w-14 md:h-14 text-border mx-auto mb-3 md:mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <h3 className="text-text-primary font-semibold mb-1 md:mb-2">{title}</h3>
            <p className="text-text-secondary text-sm">{text}</p>
            {action}
        </div>
    );
}

function RemovableChip({ label, onRemove }) {
    return (
        <button type="button" onClick={onRemove} aria-label={`Hapus filter ${label}`} className="h-7 pl-2.5 pr-2 inline-flex items-center gap-1 rounded-full bg-raised border border-border text-xs text-text-primary max-w-full">
            <span className="truncate">{label}</span>
            <span aria-hidden="true" className="text-text-muted">✕</span>
        </button>
    );
}
