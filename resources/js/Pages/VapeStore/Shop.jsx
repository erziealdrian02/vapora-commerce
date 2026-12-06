import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState, useMemo } from 'react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';
import ProductCard from '@/Components/ProductCard';
import CompactProductCard from '@/Components/CompactProductCard';
import BottomSheet from '@/Components/BottomSheet';
import { useStoreProducts } from '@/mock/db';
import { rupiahShort } from '@/lib/money';

// short: label on the phone toolbar button
const SORTS = [
    { id: 'default', label: 'Default', short: 'Sort' },
    { id: 'price-asc', label: 'Price: Low to High', short: 'Price ↑' },
    { id: 'price-desc', label: 'Price: High to Low', short: 'Price ↓' },
    { id: 'newest', label: 'Newest First', short: 'Newest' },
    { id: 'name', label: 'Name A-Z', short: 'Name A–Z' },
];
const PAGE_SIZE = 24; // "Load more" adds this many

const chip = (on) => `h-8 px-3 inline-flex items-center rounded-full text-xs whitespace-nowrap transition-colors ${on ? 'bg-primary text-on-primary font-medium' : 'bg-surface border border-border text-text-secondary hover:text-text-primary'}`;
const sheetInput = 'w-full h-11 bg-dark border border-border rounded-lg px-3 text-text-primary text-sm placeholder-text-muted focus:outline-none focus:border-primary';

function priceLabel(min, max) {
    if (min !== '' && max !== '') return `${rupiahShort(min)} – ${rupiahShort(max)}`;
    return min !== '' ? `≥ ${rupiahShort(min)}` : `≤ ${rupiahShort(max)}`;
}

export default function Shop() {
    const products = useStoreProducts();
    // Only categories that currently have products, so the filter never lists empty ones
    const CATEGORIES = [...new Set(products.map((p) => p.category))];
    // ?category= (home chips, footer) preselects a category; ?q= comes from the phone search bar
    const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
    const query = (params.get('q') ?? '').trim();
    const [selectedCategories, setSelectedCategories] = useState(() => (params.get('category') ? [params.get('category')] : []));
    const [priceMin, setPriceMin] = useState('');
    const [priceMax, setPriceMax] = useState('');
    const [sortBy, setSortBy] = useState('default');
    const [limit, setLimit] = useState(PAGE_SIZE);

    // Phone bottom sheets. The filter sheet edits a draft and applies it with the same setters as the sidebar.
    const [sheet, setSheet] = useState(null); // null | 'filter' | 'sort'
    const [draft, setDraft] = useState({ categories: [], min: '', max: '' });
    const openFilter = () => {
        setDraft({ categories: selectedCategories, min: priceMin, max: priceMax });
        setSheet('filter');
    };
    const applyDraft = () => {
        setSelectedCategories(draft.categories);
        setPriceMin(draft.min);
        setPriceMax(draft.max);
        setSheet(null);
    };
    const toggleDraftCategory = (c) => setDraft((d) => ({ ...d, categories: c === 'all' ? [] : d.categories.includes(c) ? d.categories.filter((x) => x !== c) : [...d.categories, c] }));

    const handleCategoryChange = (category) => {
        if (category === 'all') {
            setSelectedCategories([]);
            return;
        }

        setSelectedCategories(prev => {
            if (prev.includes(category)) {
                return prev.filter(c => c !== category);
            } else {
                return [...prev, category];
            }
        });
    };

    const resetFilters = () => {
        setSelectedCategories([]);
        setPriceMin('');
        setPriceMax('');
        setSortBy('default');
    };
    // The search lives in the URL, so clearing it is a fresh visit to /shop
    const resetAll = () => (query ? router.get('/shop') : resetFilters());

    const filteredProducts = useMemo(() => {
        let result = [...products];

        // Search: name, brand, category or SKU
        if (query) {
            const q = query.toLowerCase();
            result = result.filter((p) => [p.name, p.brand, p.category, p.sku].some((v) => v?.toLowerCase().includes(q)));
        }

        // Filter by category
        if (selectedCategories.length > 0) {
            result = result.filter(p => selectedCategories.includes(p.category));
        }

        // Filter by price
        if (priceMin !== '' && !isNaN(priceMin)) {
            result = result.filter(p => p.price >= parseFloat(priceMin));
        }
        if (priceMax !== '' && !isNaN(priceMax)) {
            result = result.filter(p => p.price <= parseFloat(priceMax));
        }

        // Sort
        if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
        else if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
        else if (sortBy === 'newest') result.sort((a, b) => b.id - a.id);
        else if (sortBy === 'name') result.sort((a, b) => a.name.localeCompare(b.name));

        return result;
    }, [products, query, selectedCategories, priceMin, priceMax, sortBy]);

    // New filters start again from the first page
    useEffect(() => setLimit(PAGE_SIZE), [query, selectedCategories, priceMin, priceMax, sortBy]);
    const visible = filteredProducts.slice(0, limit);

    const hasPrice = priceMin !== '' || priceMax !== '';
    const activeCount = selectedCategories.length + (hasPrice ? 1 : 0);
    const count = `${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''}`;

    return (
        <VapeStoreLayout>
            <Head title="Shop" />

            {/* Header */}
            <section className="pt-4 md:pt-28 pb-3 md:pb-8">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="flex items-center gap-2 text-xs md:text-sm text-text-secondary mb-1 md:mb-6">
                        <Link href="/" className="hover:text-text-primary transition-colors">Home</Link>
                        <span className="text-border">/</span>
                        <span className="text-text-primary">Shop</span>
                    </div>
                    <h1 className="text-xl md:text-3xl font-bold text-text-primary">All Products</h1>
                    <p className="hidden md:block text-text-secondary mt-2">Browse our premium collection of vape devices and accessories.</p>
                </div>
            </section>

            {/* Main */}
            <section className="pb-4 md:pb-24">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="flex flex-col lg:flex-row gap-10">
                        {/* Sidebar (desktop). Phones and tablets use the bottom sheets instead. */}
                        <aside className="hidden lg:block lg:w-64 flex-shrink-0">
                            <div className="bg-surface border border-border rounded-2xl p-6 sticky top-24">
                                <h3 className="text-text-primary font-semibold mb-6 flex items-center gap-2">
                                    <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
                                    Filters
                                </h3>

                                <div className="mb-8">
                                    <h4 className="text-text-primary text-sm font-medium mb-4">Category</h4>
                                    <div className="space-y-3">
                                        <label className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={selectedCategories.length === 0}
                                                onChange={() => handleCategoryChange('all')}
                                                className="w-4 h-4 rounded border-border bg-dark text-primary focus:ring-primary focus:ring-offset-0 accent-primary"
                                            />
                                            <span className="text-text-secondary text-sm">All Products</span>
                                        </label>
                                        {CATEGORIES.map(category => (
                                            <label key={category} className="flex items-center gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedCategories.includes(category)}
                                                    onChange={() => handleCategoryChange(category)}
                                                    className="w-4 h-4 rounded border-border bg-dark accent-primary"
                                                />
                                                <span className="text-text-secondary text-sm">{category}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="mb-8">
                                    <h4 className="text-text-primary text-sm font-medium mb-4">Price Range</h4>
                                    <div className="flex gap-3">
                                        <input
                                            type="number"
                                            placeholder="Min"
                                            value={priceMin}
                                            onChange={(e) => setPriceMin(e.target.value)}
                                            className="w-full bg-dark border border-border rounded-lg px-3 py-2.5 text-text-primary text-sm placeholder-text-secondary focus:outline-none focus:border-primary transition-colors"
                                        />
                                        <input
                                            type="number"
                                            placeholder="Max"
                                            value={priceMax}
                                            onChange={(e) => setPriceMax(e.target.value)}
                                            className="w-full bg-dark border border-border rounded-lg px-3 py-2.5 text-text-primary text-sm placeholder-text-secondary focus:outline-none focus:border-primary transition-colors"
                                        />
                                    </div>
                                </div>

                                <button onClick={resetFilters} className="w-full border border-border text-text-secondary text-sm py-2.5 rounded-lg hover:border-text-secondary hover:text-text-primary transition-colors">
                                    Reset Filters
                                </button>
                            </div>
                        </aside>

                        {/* Products */}
                        <div className="flex-1 min-w-0">
                            {/* Phone/tablet toolbar, sticks under the header (108px with the phone search, 64px from md) */}
                            <div className="lg:hidden sticky top-[108px] md:top-16 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 py-2 bg-dark/95 backdrop-blur-md border-b border-border flex items-center gap-2">
                                <button type="button" onClick={openFilter} className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg bg-surface border border-border text-sm text-text-primary shrink-0">
                                    <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
                                    Filter
                                    {activeCount > 0 && (
                                        <span className="min-w-5 h-5 px-1 rounded-full bg-primary text-on-primary text-[11px] font-medium tabular-nums flex items-center justify-center" aria-label={`${activeCount} active`}>{activeCount}</span>
                                    )}
                                </button>
                                <button type="button" onClick={() => setSheet('sort')} className="h-9 px-3 inline-flex items-center gap-1 rounded-lg bg-surface border border-border text-sm text-text-primary shrink-0" aria-label={`Sort: ${SORTS.find((s) => s.id === sortBy).label}`}>
                                    {SORTS.find((s) => s.id === sortBy).short}
                                    <svg className="w-3.5 h-3.5 text-text-secondary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                                </button>
                                <span className="ml-auto text-xs text-text-muted tabular-nums whitespace-nowrap">{count}</span>
                            </div>

                            {/* Phone/tablet quick category filter, same chips as the home page, in sync with the sheet */}
                            <nav aria-label="Categories" className="lg:hidden -mx-4 px-4 sm:-mx-6 sm:px-6 mt-3 flex gap-2 scroll-slider scroll-px-4">
                                <button type="button" aria-pressed={selectedCategories.length === 0} onClick={() => handleCategoryChange('all')} className={chip(selectedCategories.length === 0)}>All</button>
                                {CATEGORIES.map((c) => (
                                    <button key={c} type="button" aria-pressed={selectedCategories.includes(c)} onClick={() => handleCategoryChange(c)} className={chip(selectedCategories.includes(c))}>{c}</button>
                                ))}
                            </nav>

                            {/* Active filters, each removable */}
                            {(query || activeCount > 0) && (
                                <div className="lg:hidden mt-2 flex flex-wrap items-center gap-1.5">
                                    {query && <RemovableChip label={`“${query}”`} onRemove={() => router.get('/shop')} />}
                                    {selectedCategories.map((c) => <RemovableChip key={c} label={c} onRemove={() => handleCategoryChange(c)} />)}
                                    {hasPrice && <RemovableChip label={priceLabel(priceMin, priceMax)} onRemove={() => { setPriceMin(''); setPriceMax(''); }} />}
                                    {activeCount + (query ? 1 : 0) > 1 && (
                                        <button type="button" onClick={resetAll} className="h-7 px-1 text-xs text-primary hover:underline">Clear all</button>
                                    )}
                                </div>
                            )}

                            <div className="hidden lg:flex flex-col sm:flex-row items-start sm:items-center justify-between bg-surface border border-border rounded-xl p-4 mb-8 gap-4">
                                <span className="text-text-secondary text-sm flex flex-wrap items-center gap-2">
                                    Showing {count}
                                    {query && (
                                        <button type="button" onClick={() => router.get('/shop')} className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-raised border border-border text-text-primary text-xs" aria-label={`Clear search ${query}`}>
                                            for “{query}” <span aria-hidden="true">×</span>
                                        </button>
                                    )}
                                </span>
                                <div className="flex items-center gap-3">
                                    <label htmlFor="shop-sort" className="text-text-secondary text-sm">Sort by:</label>
                                    <select
                                        id="shop-sort"
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
                                        className="bg-dark border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-primary cursor-pointer"
                                    >
                                        {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                                    </select>
                                </div>
                            </div>

                            {filteredProducts.length > 0 ? (
                                <>
                                    {/* Phones: compact cards, 2 columns, 8px gap. md: and up: the original cards and grid. */}
                                    <div className="grid grid-cols-2 gap-2 md:gap-7 xl:grid-cols-3 mt-3 lg:mt-0">
                                        {visible.map(product => [
                                            <CompactProductCard key={`c${product.id}`} product={product} className="md:hidden" />,
                                            <ProductCard key={`d${product.id}`} product={product} className="hidden md:block" />,
                                        ])}
                                    </div>
                                    {filteredProducts.length > limit && (
                                        <button type="button" onClick={() => setLimit((n) => n + PAGE_SIZE)} className="mt-4 w-full h-10 rounded-lg bg-surface border border-border text-sm text-text-primary hover:bg-raised transition-colors tabular-nums">
                                            Load more ({filteredProducts.length - limit} left)
                                        </button>
                                    )}
                                </>
                            ) : (
                                <div className="text-center py-10 md:py-24">
                                    <svg className="w-10 h-10 md:w-14 md:h-14 text-border mx-auto mb-3 md:mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                    <h3 className="text-text-primary font-semibold mb-1 md:mb-2">No products found</h3>
                                    <p className="text-text-secondary text-sm">Try adjusting your filters.</p>
                                    <button type="button" onClick={resetAll} className="lg:hidden mt-4 h-10 px-4 rounded-lg bg-raised border border-border text-sm text-text-primary hover:bg-border transition-colors">
                                        Reset filters
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <BottomSheet
                open={sheet === 'filter'}
                onClose={() => setSheet(null)}
                title="Filter"
                footer={(
                    <div className="grid grid-cols-2 gap-2">
                        <button type="button" onClick={() => setDraft({ categories: [], min: '', max: '' })} className="h-11 rounded-lg bg-raised border border-border text-sm font-medium text-text-primary hover:bg-border transition-colors">Reset</button>
                        <button type="button" onClick={applyDraft} className="h-11 rounded-lg bg-primary text-on-primary text-sm font-medium hover:bg-primary-hover transition-colors">Apply</button>
                    </div>
                )}
            >
                <h3 className="text-sm font-medium text-text-primary mb-2">Category</h3>
                <div className="flex flex-wrap gap-2">
                    <button type="button" aria-pressed={draft.categories.length === 0} onClick={() => toggleDraftCategory('all')} className={chip(draft.categories.length === 0)}>All</button>
                    {CATEGORIES.map((c) => (
                        <button key={c} type="button" aria-pressed={draft.categories.includes(c)} onClick={() => toggleDraftCategory(c)} className={chip(draft.categories.includes(c))}>{c}</button>
                    ))}
                </div>
                <h3 className="text-sm font-medium text-text-primary mt-5 mb-2">Price range</h3>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <label htmlFor="sheet-min" className="sr-only">Minimum price</label>
                        <input id="sheet-min" type="number" inputMode="numeric" min="0" placeholder="Min (Rp)" value={draft.min} onChange={(e) => setDraft((d) => ({ ...d, min: e.target.value }))} className={sheetInput} />
                    </div>
                    <div>
                        <label htmlFor="sheet-max" className="sr-only">Maximum price</label>
                        <input id="sheet-max" type="number" inputMode="numeric" min="0" placeholder="Max (Rp)" value={draft.max} onChange={(e) => setDraft((d) => ({ ...d, max: e.target.value }))} className={sheetInput} />
                    </div>
                </div>
            </BottomSheet>

            <BottomSheet open={sheet === 'sort'} onClose={() => setSheet(null)} title="Sort by">
                <ul className="-mx-2">
                    {SORTS.map((s) => (
                        <li key={s.id}>
                            <button
                                type="button"
                                aria-pressed={sortBy === s.id}
                                onClick={() => { setSortBy(s.id); setSheet(null); }}
                                className={`w-full h-11 px-2 flex items-center justify-between rounded-lg text-sm transition-colors ${sortBy === s.id ? 'text-text-primary' : 'text-text-secondary hover:bg-raised hover:text-text-primary'}`}
                            >
                                {s.label}
                                {sortBy === s.id && <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7" /></svg>}
                            </button>
                        </li>
                    ))}
                </ul>
            </BottomSheet>
        </VapeStoreLayout>
    );
}

function RemovableChip({ label, onRemove }) {
    return (
        <button type="button" onClick={onRemove} aria-label={`Remove filter ${label}`} className="h-7 pl-2.5 pr-2 inline-flex items-center gap-1 rounded-full bg-raised border border-border text-xs text-text-primary max-w-full">
            <span className="truncate">{label}</span>
            <span aria-hidden="true" className="text-text-muted">✕</span>
        </button>
    );
}
