import { useSyncExternalStore } from 'react';
import seed from './seed';
import { backfillOrderEntries } from './ledgerRules';

// Mock database in the browser (localStorage), shaped like the MySQL tables in
// database/vaporix_schema.sql. Admin CRUD writes here, the storefront reads from here.
// shortcut: per-browser only and lost on "Reset"; swap these functions for Laravel API calls when the backend exists.

const KEY = 'lunar_mock_db_v1';
const EVENT = 'mockdb:change';
export const SAVE_FAILED = 'mockdb:save-failed';
const listeners = new Set();

function load() {
    try {
        const raw = localStorage.getItem(KEY);
        // Seed first so tables added later (e.g. orders) exist for browsers with older saved data
        if (raw) return migrate({ ...structuredClone(seed), ...JSON.parse(raw) });
    } catch {}
    return { ...structuredClone(seed), _v: VERSION };
}

const VERSION = 6;
const USD_TO_IDR = 16000; // only for converting rows saved before v3

// Bring data saved by an older build up to date without touching what the user changed.
function migrate(s) {
    const v = s._v ?? 1;
    // v2: sample online orders were added to the seed; append the ones this browser doesn't have
    if (v < 2) {
        const have = new Set(s.orders.map((o) => o.order_number));
        let id = Math.max(0, ...s.orders.map((o) => o.id));
        const missing = seed.orders.filter((o) => !have.has(o.order_number)).map((o) => ({ ...structuredClone(o), id: ++id }));
        s = { ...s, orders: [...s.orders, ...missing] };
    }
    // v3: prices moved from USD to whole rupiah
    if (v < 3) {
        const seedProduct = Object.fromEntries(seed.products.map((p) => [p.sku, p]));
        const seedOrder = Object.fromEntries(seed.orders.map((o) => [o.order_number, o]));
        const conv = (x) => (x == null ? x : Math.round(Number(x) * USD_TO_IDR));
        const convProduct = (x) => (x == null ? x : Math.round((Number(x) * USD_TO_IDR) / 1000) * 1000);
        // Someone may already have typed rupiah into a user-made row; nothing in this shop costs under Rp 10.000
        const looksUsd = (x) => x != null && Number(x) < 10000;
        s = {
            ...s,
            products: s.products.map((p) => {
                const sp = seedProduct[p.sku];
                if (sp) return { ...p, price: sp.price, original_price: sp.original_price };
                return looksUsd(p.price) ? { ...p, price: convProduct(p.price), original_price: convProduct(p.original_price) } : p;
            }),
            orders: s.orders.map((o) => {
                const so = seedOrder[o.order_number];
                if (so) return { ...structuredClone(so), id: o.id, status: o.status, payment_status: o.payment_status, paid_at: o.paid_at };
                if (!looksUsd(o.grand_total)) return o;
                // Reprice from the new rupiah list (a straight exchange-rate conversion is far pricier than the new prices)
                const items = o.items.map((i) => {
                    const price = seed.products.find((p) => p.id === i.product_id)?.price ?? convProduct(i.price);
                    return { ...i, price, total: price * i.quantity };
                });
                const subtotal = items.reduce((sum, i) => sum + i.total, 0);
                const shipping_cost = o.shipping_cost ? 15000 : 0;
                const tax_amount = o.tax_amount ? Math.round(subtotal * 0.11) : 0;
                const discount_amount = conv(o.discount_amount) ?? 0;
                const grand_total = subtotal + shipping_cost + tax_amount - discount_amount;
                return {
                    ...o, items, subtotal, shipping_cost, tax_amount, discount_amount, grand_total,
                    paid_amount: o.paid_amount == null ? null : grand_total,
                    change_amount: 0,
                };
            }),
        };
    }
    // v4: buku besar. accounts and product_price_histories arrive from the seed through load();
    // every order this browser already has as paid (POS sales included) gets its "in" entry, so balances add up.
    if (v < 4) s = { ...s, ledger_entries: backfillOrderEntries(s.orders, s.accounts) };
    // v5: two-level categories + filterable product attributes
    if (v < 5) s = migrateCategoryTree(s);
    // v6: Indonesian names for the groups (and two plain-English subs); a name the user already changed stays
    if (v < 6) s = { ...s, categories: s.categories.map((c) => ({ ...c, name: CATEGORY_RENAMES[c.slug]?.[0] === c.name ? CATEGORY_RENAMES[c.slug][1] : c.name })) };
    return { ...s, _v: VERSION };
}

/**
 * Bring this browser's categories onto the seed's tree without losing user changes:
 * a seed category matches by slug, else it takes over a row with one of its legacy slugs
 * (Sub-Ohm Kit becomes Starter Kit); other legacy rows merge into it (AIO System -> Pod System).
 * Categories the user made themselves stay, as groups. Attribute tables come from the seed.
 */
// slug -> [old name, new name]; same list as migration 2026_12_06_000003
const CATEGORY_RENAMES = {
    'devices': ['Devices', 'Perangkat'],
    'atomizers': ['Atomizers', 'Atomizer'],
    'liquids': ['Liquids', 'Liquid'],
    'accessories': ['Accessories', 'Aksesoris'],
    'battery': ['Battery', 'Baterai'],
    'cotton-wire': ['Cotton & Wire', 'Kapas & Kawat'],
};

function migrateCategoryTree(s) {
    let cats = s.categories.map((c) => ({ parent_id: null, sort_order: 0, icon: null, description: null, legacy_slugs: [], ...c }));
    let products = s.products;
    const idOf = {}; // seed id -> id in this browser
    const freeId = (preferred) => (cats.some((c) => c.id === preferred) ? Math.max(0, ...cats.map((c) => c.id)) + 1 : preferred);

    seed.categories.forEach((sc) => {
        const legacy = cats.filter((c) => sc.legacy_slugs.includes(c.slug));
        let target = cats.find((c) => c.slug === sc.slug) ?? legacy.shift();
        if (!target) {
            target = { ...structuredClone(sc), id: freeId(sc.id) };
            cats.push(target);
        } else {
            Object.assign(target, {
                name: target.slug === sc.slug ? target.name : sc.name, // keep a name the user edited
                slug: sc.slug,
                icon: sc.icon,
                sort_order: sc.sort_order,
                legacy_slugs: [...new Set([...(target.legacy_slugs ?? []), ...sc.legacy_slugs])],
            });
        }
        legacy.forEach((old) => {
            products = products.map((p) => (p.category_id === old.id ? { ...p, category_id: target.id } : p));
            cats = cats.filter((c) => c.id !== old.id);
        });
        idOf[sc.id] = target.id;
    });
    seed.categories.forEach((sc) => {
        cats.find((c) => c.id === idOf[sc.id]).parent_id = sc.parent_id == null ? null : idOf[sc.parent_id];
    });

    const seedAttrs = Object.fromEntries(seed.products.map((p) => [p.sku, p.attributes]));
    return {
        ...s,
        categories: cats,
        products: products.map((p) => ({ ...p, attributes: p.attributes ?? structuredClone(seedAttrs[p.sku] ?? {}) })),
        attributes: structuredClone(seed.attributes),
        category_attributes: seed.category_attributes.map((r) => ({ ...r, category_id: idOf[r.category_id] })),
    };
}

let state = load();

function commit(next) {
    state = next;
    try {
        localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
        // Usually the ~5 MB localStorage quota (pictures take the most). The change stays only until reload,
        // so tell the user instead of losing it silently (AdminLayout shows the alert). Deferred so it lands after
        // the page's own "saved" toast: only one toast shows at a time and this one must be the one left on screen.
        setTimeout(() => window.dispatchEvent(new Event(SAVE_FAILED)), 0);
    }
    listeners.forEach((l) => l());
    window.dispatchEvent(new Event(EVENT));
}

// Other tabs (e.g. storefront open next to admin) pick up changes too
if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
        if (e.key === KEY) {
            state = load();
            listeners.forEach((l) => l());
        }
    });
}

const now = () => new Date().toISOString();

export const db = {
    all: (table) => state[table],
    find: (table, id) => state[table].find((r) => r.id === Number(id)),

    insert(table, data) {
        const id = Math.max(0, ...state[table].map((r) => r.id)) + 1;
        const row = { ...data, id, created_at: now(), updated_at: now() };
        commit({ ...state, [table]: [...state[table], row] });
        return row;
    },

    update(table, id, patch) {
        commit({
            ...state,
            [table]: state[table].map((r) => (r.id === id ? { ...r, ...patch, id, updated_at: now() } : r)),
        });
    },

    remove(table, id) {
        const next = { ...state, [table]: state[table].filter((r) => r.id !== id) };
        // Mirror the schema's ON DELETE SET NULL on products.category_id / products.brand_id
        const fk = { categories: 'category_id', brands: 'brand_id' }[table];
        if (fk) next.products = next.products.map((p) => (p[fk] === id ? { ...p, [fk]: null } : p));
        // Deleting a group keeps its sub-categories (they become groups) and drops its filter mapping
        if (table === 'categories') {
            next.categories = next.categories.map((c) => (c.parent_id === id ? { ...c, parent_id: null } : c));
            next.category_attributes = next.category_attributes.filter((r) => r.category_id !== id);
        }
        commit(next);
    },

    reset() {
        commit({ ...structuredClone(seed), _v: VERSION });
    },
};

function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
}

/** Live rows of one table; re-renders on every change. */
export function useTable(table) {
    return useSyncExternalStore(subscribe, () => state[table]);
}

/** Products in the shape the storefront components expect, hiding drafts. */
export function useStoreProducts() {
    const products = useTable('products');
    const categories = useTable('categories');
    const brands = useTable('brands');
    return products
        .filter((p) => p.status !== 'draft')
        .map((p) => ({
            id: p.id,
            sku: p.sku,
            name: p.name,
            category: categories.find((c) => c.id === p.category_id)?.name ?? 'Uncategorized',
            categoryId: p.category_id ?? null,
            brand: brands.find((b) => b.id === p.brand_id)?.name ?? null,
            brandSlug: brands.find((b) => b.id === p.brand_id)?.slug ?? null,
            attributes: p.attributes ?? {},
            createdAt: p.created_at ?? null,
            price: Number(p.price),
            originalPrice: p.original_price ? Number(p.original_price) : null,
            stock: p.stock,
            image: p.image,
            description: p.description,
            specs: p.specs,
            badge: p.badge,
            rating: p.rating,
            reviews: p.total_reviews,
        }));
}
