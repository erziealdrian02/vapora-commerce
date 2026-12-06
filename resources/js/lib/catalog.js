// Storefront catalogue rules: category tree, slug resolution, filter definitions per category,
// URL state, filtering, facet counts and sorting. Pure functions over the mock rows.
// shortcut: everything runs in the browser over the whole catalogue (fine for a demo-sized mock);
// with the backend, filterProducts/facetCounts become SQL queries on the indexes in vaporix_schema.sql.
import { rupiahShort } from '@/lib/money';

export const PRICE_PRESETS = [
    { id: 'lt200', label: '< 200rb', min: '', max: '199999' },
    { id: '200-500', label: '200–500rb', min: '200000', max: '500000' },
    { id: 'gt500', label: '> 500rb', min: '500001', max: '' },
];

// URL values; 'terkait' is the default and is left out of the URL
export const SORTS = [
    { id: 'terkait', label: 'Terkait' },
    { id: 'terbaru', label: 'Terbaru' },
    { id: 'terlaris', label: 'Terlaris' },
    { id: 'harga-asc', label: 'Harga terendah' },
    { id: 'harga-desc', label: 'Harga tertinggi' },
];

// Global yes/no filters, each its own URL key
export const TOGGLES = [
    { id: 'promo', label: 'Promo', param: 'promo', test: (p) => p.originalPrice > p.price },
    { id: 'rating', label: 'Rating 4+', param: 'rating', test: (p) => p.rating >= 4 },
    { id: 'stock', label: 'Stok tersedia', param: 'stock', test: (p) => p.stock > 0 },
];

// ---------- categories ----------
const bySort = (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.name.localeCompare(b.name);
const matchesSlug = (c, slug) => c.slug === slug || (c.legacy_slugs ?? []).includes(slug);

/** Groups (top level) with their sub-categories and product counts. A category whose parent is missing counts as a group. */
export function categoryTree(categories, products) {
    const count = {};
    products.forEach((p) => { if (p.categoryId != null) count[p.categoryId] = (count[p.categoryId] ?? 0) + 1; });
    const ids = new Set(categories.map((c) => c.id));
    return categories
        .filter((c) => c.parent_id == null || !ids.has(c.parent_id))
        .sort(bySort)
        .map((g) => {
            const children = categories.filter((c) => c.parent_id === g.id).sort(bySort).map((c) => ({ ...c, count: count[c.id] ?? 0 }));
            return { ...g, children, count: (count[g.id] ?? 0) + children.reduce((s, c) => s + c.count, 0) };
        });
}

export const shopPath = (group, sub) => `/shop${group ? `/${group.slug}` : ''}${sub ? `/${sub.slug}` : ''}`;

/**
 * /shop/{group}/{sub} -> categories. Old slugs (legacy_slugs) and a sub-category given as the
 * first segment (/shop/rda) resolve too, with `redirect` set to the canonical path.
 */
export function resolveCategory(categories, groupSlug, subSlug) {
    if (!groupSlug) return { group: null, sub: null, redirect: null };
    const find = (slug, pool) => pool.find((c) => c.slug === slug) ?? pool.find((c) => matchesSlug(c, slug));
    const byId = (id) => categories.find((c) => c.id === id);
    const node = find(groupSlug, categories);
    if (!node) return { notFound: true };
    let group = node;
    let sub = null;
    if (node.parent_id != null && byId(node.parent_id)) {
        if (subSlug) return { notFound: true };
        group = byId(node.parent_id);
        sub = node;
    } else if (subSlug) {
        sub = find(subSlug, categories.filter((c) => c.parent_id === group.id));
        if (!sub) return { notFound: true };
    }
    const canonical = shopPath(group, sub);
    const asked = `/shop/${[groupSlug, subSlug].filter(Boolean).join('/')}`;
    return { group, sub, redirect: canonical !== asked ? canonical : null };
}

/** Category ids a page shows: the sub-category, or the group and all its sub-categories. */
export function scopeIds(categories, group, sub) {
    if (sub) return new Set([sub.id]);
    if (group) return new Set([group.id, ...categories.filter((c) => c.parent_id === group.id).map((c) => c.id)]);
    return null;
}

/** Attribute definitions for a category, its ancestors' first (Liquids -> Freebase). */
export function attributesFor(categoryId, { categories, attributes, categoryAttributes }) {
    const chain = [];
    for (let c = categories.find((x) => x.id === categoryId); c && !chain.includes(c.id); c = categories.find((x) => x.id === c.parent_id)) {
        chain.push(c.id);
    }
    const out = [];
    categoryAttributes
        .filter((r) => chain.includes(r.category_id))
        .sort((a, b) => chain.indexOf(b.category_id) - chain.indexOf(a.category_id) || a.sort_order - b.sort_order)
        .forEach((r) => {
            const a = attributes.find((x) => x.id === r.attribute_id);
            if (a && !out.includes(a)) out.push(a);
        });
    return out;
}

// ---------- filter definitions ----------
const bucketValue = (b) => `${b.min ?? ''}-${b.max ?? ''}`;
const bucketLabel = (b, unit) => b.label ?? `${b.min ?? '…'}–${b.max ?? '…'}${unit ? ` ${unit}` : ''}`;

export function attributeOptions(a) {
    if (a.type === 'enum') return a.options ?? [];
    if (a.type === 'bool') return [{ value: 'yes', label: 'Ya' }];
    return (a.buckets ?? []).map((b) => ({ value: bucketValue(b), label: bucketLabel(b, a.unit) }));
}

/** Filter groups shown for a page: price, brand, the category's attributes, then the yes/no toggles. */
export function filterGroups({ attrs, brands }) {
    return [
        { id: 'price', label: 'Harga', kind: 'price', options: PRICE_PRESETS.map((p) => ({ value: p.id, label: p.label })) },
        { id: 'brand', label: 'Merek', kind: 'multi', options: brands.map((b) => ({ value: b.slug, label: b.name })) },
        ...attrs.map((a) => ({ id: a.key, label: a.label, kind: 'multi', attr: a, options: attributeOptions(a) })),
        { id: 'more', label: 'Lainnya', kind: 'toggles', options: TOGGLES.map((t) => ({ value: t.id, label: t.label })) },
    ];
}

// ---------- state <-> URL ----------
/** Filter state from the query string. Only keys of the current groups are read. */
export function readState(search, groups) {
    const q = new URLSearchParams(search);
    const [min = '', max = ''] = (q.get('price') ?? '').split('-');
    const sel = {};
    groups.filter((g) => g.kind === 'multi').forEach((g) => {
        const allowed = new Set(g.options.map((o) => o.value));
        sel[g.id] = (q.get(g.id) ?? '').split(',').filter((v) => allowed.has(v));
    });
    return {
        q: (q.get('q') ?? '').trim(),
        sort: SORTS.some((s) => s.id === q.get('sort')) ? q.get('sort') : 'terkait',
        price: { min: /^\d*$/.test(min) ? min : '', max: /^\d*$/.test(max) ? max : '' },
        sel,
        toggles: Object.fromEntries(TOGGLES.map((t) => [t.id, q.has(t.param)])),
    };
}

/** Query object for the URL (empty values left out, so links stay short). */
export function stateToQuery(state) {
    const out = {};
    if (state.q) out.q = state.q;
    Object.entries(state.sel).forEach(([k, v]) => { if (v.length) out[k] = v.join(','); });
    if (state.price.min || state.price.max) out.price = `${state.price.min}-${state.price.max}`;
    TOGGLES.forEach((t) => { if (state.toggles[t.id]) out[t.param] = t.id === 'rating' ? '4' : '1'; });
    if (state.sort !== 'terkait') out.sort = state.sort;
    return out;
}

export const toSearch = (query) => {
    const s = new URLSearchParams(query).toString();
    return s ? `?${s}` : '';
};

export const emptyFilters = (state) => ({
    ...state,
    price: { min: '', max: '' },
    sel: Object.fromEntries(Object.keys(state.sel).map((k) => [k, []])),
    toggles: Object.fromEntries(TOGGLES.map((t) => [t.id, false])),
});

// ---------- filtering ----------
export function searchMatches(p, q) {
    if (!q) return true;
    const s = q.toLowerCase();
    return [p.name, p.brand, p.category, p.sku].some((v) => v?.toLowerCase().includes(s));
}

function inBucket(value, bucket) {
    const [min, max] = bucket.split('-');
    return (min === '' || value >= Number(min)) && (max === '' || value <= Number(max));
}

function matchesGroup(p, g, values) {
    if (g.id === 'brand') return values.includes(p.brandSlug);
    const a = g.attr;
    const v = p.attributes?.[a.key];
    if (v == null || v === '') return false;
    if (a.type === 'enum') return values.includes(String(v));
    if (a.type === 'bool') return v === true;
    return values.some((b) => inBucket(Number(v), b));
}

const priceOk = (p, { min, max }) => (min === '' || p.price >= Number(min)) && (max === '' || p.price <= Number(max));

/** OR inside a group, AND across groups. `skip` leaves one group out (for its own facet counts). */
export function passes(p, state, groups, skip = null) {
    for (const g of groups) {
        if (g.kind === 'multi' && g.id !== skip) {
            const values = state.sel[g.id] ?? [];
            if (values.length && !matchesGroup(p, g, values)) return false;
        }
    }
    if (skip !== 'price' && !priceOk(p, state.price)) return false;
    return TOGGLES.every((t) => t.id === skip || !state.toggles[t.id] || t.test(p));
}

export const filterProducts = (products, state, groups) => products.filter((p) => passes(p, state, groups));

/**
 * Count per option, as if that option were picked on top of every other active filter.
 * Shape: { [groupId]: { [value]: n }, price: { [presetId]: n }, more: { [toggleId]: n } }
 */
export function facetCounts(products, state, groups) {
    const out = {};
    groups.forEach((g) => {
        if (g.kind === 'multi') {
            const base = products.filter((p) => passes(p, state, groups, g.id));
            out[g.id] = Object.fromEntries(g.options.map((o) => [o.value, base.filter((p) => matchesGroup(p, g, [o.value])).length]));
        } else if (g.kind === 'price') {
            const base = products.filter((p) => passes(p, state, groups, 'price'));
            out.price = Object.fromEntries(PRICE_PRESETS.map((pr) => [pr.id, base.filter((p) => priceOk(p, pr)).length]));
        } else {
            out.more = Object.fromEntries(TOGGLES.map((t) => [t.id, products.filter((p) => passes(p, state, groups, t.id) && t.test(p)).length]));
        }
    });
    return out;
}

/** Number of active filters (each picked value, the price range and each toggle). */
export const activeCount = (state) =>
    Object.values(state.sel).reduce((s, v) => s + v.length, 0) + (state.price.min || state.price.max ? 1 : 0) + TOGGLES.filter((t) => state.toggles[t.id]).length;

/** Removable chips for the active filters: [{ key, label, remove(state) -> state }] */
export function activeChips(state, groups) {
    const chips = [];
    groups.filter((g) => g.kind === 'multi').forEach((g) => {
        (state.sel[g.id] ?? []).forEach((v) => chips.push({
            key: `${g.id}:${v}`,
            label: g.options.find((o) => o.value === v)?.label ?? v,
            remove: (s) => ({ ...s, sel: { ...s.sel, [g.id]: s.sel[g.id].filter((x) => x !== v) } }),
        }));
    });
    if (state.price.min || state.price.max) {
        const { min, max } = state.price;
        chips.push({
            key: 'price',
            label: min && max ? `${rupiahShort(min)} – ${rupiahShort(max)}` : min ? `≥ ${rupiahShort(min)}` : `≤ ${rupiahShort(max)}`,
            remove: (s) => ({ ...s, price: { min: '', max: '' } }),
        });
    }
    TOGGLES.forEach((t) => {
        if (state.toggles[t.id]) chips.push({ key: t.id, label: t.label, remove: (s) => ({ ...s, toggles: { ...s.toggles, [t.id]: false } }) });
    });
    return chips;
}

// ---------- sorting ----------
/** sold: { productId: units } from paid orders, for "Terlaris" */
export function sortProducts(list, sort, { q = '', sold = {} } = {}) {
    const arr = [...list];
    if (sort === 'terbaru') return arr.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '') || b.id - a.id);
    if (sort === 'terlaris') return arr.sort((a, b) => (sold[b.id] ?? 0) - (sold[a.id] ?? 0) || (b.reviews ?? 0) - (a.reviews ?? 0));
    if (sort === 'harga-asc') return arr.sort((a, b) => a.price - b.price);
    if (sort === 'harga-desc') return arr.sort((a, b) => b.price - a.price);
    if (!q) return arr; // Terkait without a search keeps the catalogue order
    const s = q.toLowerCase();
    const score = (p) => (p.name.toLowerCase().startsWith(s) ? 3 : p.name.toLowerCase().includes(s) ? 2 : 1);
    return arr.sort((a, b) => score(b) - score(a));
}

/** Units sold per product from paid or completed orders. */
export function soldUnits(orders) {
    const sold = {};
    orders
        .filter((o) => o.payment_status === 'paid' || o.status === 'completed')
        .forEach((o) => (o.items ?? []).forEach((i) => { sold[i.product_id] = (sold[i.product_id] ?? 0) + i.quantity; }));
    return sold;
}
