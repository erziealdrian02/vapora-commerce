import { useSyncExternalStore } from 'react';
import seed from './seed';

// Mock database in the browser (localStorage), shaped like the MySQL tables in
// database/vaporix_schema.sql. Admin CRUD writes here, the storefront reads from here.
// shortcut: per-browser only and lost on "Reset"; swap these functions for Laravel API calls when the backend exists.

const KEY = 'lunar_mock_db_v1';
const EVENT = 'mockdb:change';
const listeners = new Set();

function load() {
    try {
        const raw = localStorage.getItem(KEY);
        if (raw) return JSON.parse(raw);
    } catch {}
    return structuredClone(seed);
}

let state = load();

function commit(next) {
    state = next;
    try {
        localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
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
        commit(next);
    },

    reset() {
        commit(structuredClone(seed));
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
            brand: brands.find((b) => b.id === p.brand_id)?.name ?? null,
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
