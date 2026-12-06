// Prices are whole rupiah (IDR).
// Initial mock data, copied from the seed section of database/vaporix_schema.sql.
// Keep the two in sync when either changes.
import { backfillOrderEntries } from './ledgerRules';

const t = '2026-01-01T00:00:00.000Z';
const stamp = { created_at: t, updated_at: t };

const brands = [
    { id: 1, name: 'Vaporesso', slug: 'vaporesso', origin: 'China' },
    { id: 2, name: 'Smok', slug: 'smok', origin: 'China' },
    { id: 3, name: 'ElfBar', slug: 'elfbar', origin: 'China' },
    { id: 4, name: 'GeekVape', slug: 'geekvape', origin: 'China' },
    { id: 5, name: 'Nasty Juice', slug: 'nasty-juice', origin: 'Malaysia' },
    { id: 6, name: 'Dinner Lady', slug: 'dinner-lady', origin: 'UK' },
].map((r) => ({ ...r, ...stamp }));

// Two levels: groups (parent_id null) and their sub-categories. Products sit in sub-categories.
// legacy_slugs: old slugs that still resolve (and redirect) to this category.
// icon: key for the storefront Categories page (see ICONS in Pages/VapeStore/Categories.jsx).
// ids 1-7 are kept from the old flat list so existing products keep their category.
const categories = [
    { id: 10, name: 'Devices', slug: 'devices', parent_id: null, sort_order: 1, icon: 'device' },
    { id: 11, name: 'Atomizers', slug: 'atomizers', parent_id: null, sort_order: 2, icon: 'atomizer' },
    { id: 12, name: 'Liquids', slug: 'liquids', parent_id: null, sort_order: 3, icon: 'liquid' },
    { id: 6, name: 'Accessories', slug: 'accessories', parent_id: null, sort_order: 4, icon: 'accessory' },

    { id: 2, name: 'Pod System', slug: 'pod-system', parent_id: 10, sort_order: 1, icon: 'pod', legacy_slugs: ['aio-system'] },
    { id: 1, name: 'Box Mod', slug: 'box-mod', parent_id: 10, sort_order: 2, icon: 'mod' },
    { id: 13, name: 'Starter Kit', slug: 'starter-kit', parent_id: 10, sort_order: 3, icon: 'kit', legacy_slugs: ['sub-ohm-kit'] },
    { id: 3, name: 'Disposable', slug: 'disposable', parent_id: 10, sort_order: 4, icon: 'disposable' },

    { id: 7, name: 'RDA', slug: 'rda', parent_id: 11, sort_order: 1, icon: 'rda' },
    { id: 14, name: 'RTA', slug: 'rta', parent_id: 11, sort_order: 2, icon: 'rda' },
    { id: 15, name: 'Sub-Ohm Tank', slug: 'sub-ohm-tank', parent_id: 11, sort_order: 3, icon: 'tank' },

    { id: 4, name: 'Freebase', slug: 'freebase', parent_id: 12, sort_order: 1, icon: 'liquid', legacy_slugs: ['e-liquid-freebase'] },
    { id: 5, name: 'Salt Nic', slug: 'salt-nic', parent_id: 12, sort_order: 2, icon: 'liquid', legacy_slugs: ['e-liquid-salt-nic'] },

    { id: 16, name: 'Coil', slug: 'coil', parent_id: 6, sort_order: 1, icon: 'coil' },
    { id: 17, name: 'Cartridge/Pod', slug: 'cartridge-pod', parent_id: 6, sort_order: 2, icon: 'pod' },
    { id: 18, name: 'Battery', slug: 'battery', parent_id: 6, sort_order: 3, icon: 'battery' },
    { id: 19, name: 'Charger', slug: 'charger', parent_id: 6, sort_order: 4, icon: 'charger' },
    { id: 20, name: 'Cotton & Wire', slug: 'cotton-wire', parent_id: 6, sort_order: 5, icon: 'coil' },
].map((r) => ({ description: null, legacy_slugs: [], ...r, ...stamp }));

// `specs` inlines the product_specs table (spec_value ordered by sort_order)
const products = [
    { id: 1, sku: 'PRD-001', name: 'Nebula X Pro', slug: 'nebula-x-pro', category_id: 2, brand_id: 2, price: 289000, original_price: 349000, stock: 45, badge: 'Best Seller', rating: 4.8, total_reviews: 234, image: '/img/product-pod.png', status: 'active',
        description: 'Ultra-compact pod system with advanced mesh coil technology delivering exceptional flavor. 1000mAh battery, adjustable airflow, and sleek LED indicator. Perfect for MTL and restricted DTL vaping.',
        specs: ['1000mAh Battery', '2ml Pod Capacity', 'Mesh Coil 0.8Ω', 'Type-C Charging', 'Adjustable Airflow'] },
    { id: 2, sku: 'PRD-002', name: 'Cyber Pulse 220W', slug: 'cyber-pulse-220w', category_id: 1, brand_id: 1, price: 749000, original_price: 899000, stock: 45, badge: 'New', rating: 4.9, total_reviews: 156, image: '/img/product-boxmod.png', status: 'active',
        description: 'Powered by dual 18650 batteries with an advanced chipset supporting VW/TC/Bypass modes. 1.3" TFT color display, zinc alloy construction, and intelligent coil recognition.',
        specs: ['220W Max Output', 'Dual 18650', '1.3" TFT Screen', 'TC/VW/Bypass', 'Zinc Alloy Body'] },
    { id: 3, sku: 'PRD-003', name: 'Neon Drift 5000', slug: 'neon-drift-5000', category_id: 3, brand_id: 3, price: 99000, original_price: null, stock: 120, badge: null, rating: 4.5, total_reviews: 412, image: '/img/product-disposable.png', status: 'active',
        description: 'Pre-filled with 12ml of premium e-liquid, delivering up to 5000 puffs. 10 vibrant flavors with draw-activated firing. No charging, no refilling.',
        specs: ['5000 Puffs', '12ml E-liquid', '550mAh Battery', 'Draw-Activated', '10 Flavors'] },
    { id: 4, sku: 'PRD-004', name: 'Quantum Coil RDA', slug: 'quantum-coil-rda', category_id: 7, brand_id: 4, price: 249000, original_price: 299000, stock: 30, badge: 'Hot', rating: 4.7, total_reviews: 189, image: '/img/product-rda.png', status: 'active',
        description: 'Postless build deck with deep juice well, honeycomb airflow system, and 810 resin drip tip. 304 stainless steel with gold-plated 510 pin.',
        specs: ['Postless Deck', '24mm Diameter', 'Honeycomb Airflow', '810 Drip Tip', 'Gold-Plated 510'] },
    { id: 5, sku: 'PRD-005', name: 'Eclipse Mini Pod', slug: 'eclipse-mini-pod', category_id: 2, brand_id: 2, price: 189000, original_price: null, stock: 60, badge: null, rating: 4.3, total_reviews: 98, image: '/img/product-pod.png', status: 'active',
        description: 'Ultra-portable and featherlight. 400mAh battery, auto-draw activation, and magnetic pod connection. The perfect companion for vapers on the go.',
        specs: ['400mAh Battery', '1.5ml Pod', 'Auto-Draw', 'Magnetic Pod', 'LED Indicator'] },
    { id: 6, sku: 'PRD-006', name: 'Storm Breaker Kit', slug: 'storm-breaker-kit', category_id: 13, brand_id: 4, price: 429000, original_price: 549000, stock: 25, badge: 'Sale', rating: 4.6, total_reviews: 267, image: '/img/product-boxmod.png', status: 'active',
        description: 'Powerful 80W mod with top-fill sub-ohm tank. Supports regular and mesh coils. 3000mAh internal battery, 5-click safety lock, and OLED display.',
        specs: ['80W Output', '3000mAh Battery', '5ml Tank', 'Top-Fill Design', 'OLED Display'] },
    { id: 7, sku: 'PRD-007', name: 'Phantom Cloud X', slug: 'phantom-cloud-x', category_id: 1, brand_id: 1, price: 499000, original_price: null, stock: 35, badge: null, rating: 4.4, total_reviews: 143, image: '/img/product-boxmod.png', status: 'active',
        description: 'Single 21700 battery mod with 100W output, ergonomic grip, and advanced safety protections. Includes 4ml mesh coil tank.',
        specs: ['100W Output', 'Single 21700', '4ml Tank', 'Mesh Coil', 'Ergonomic Design'] },
    { id: 8, sku: 'PRD-008', name: 'Infinity Loop AIO', slug: 'infinity-loop-aio', category_id: 2, brand_id: 2, price: 349000, original_price: 449000, stock: 40, badge: 'Popular', rating: 4.6, total_reviews: 321, image: '/img/product-disposable.png', status: 'active',
        description: 'All-In-One system with replaceable coils, 1500mAh battery, and 3.5ml capacity. Compatible with freebase and nicotine salt e-liquids.',
        specs: ['1500mAh Battery', '3.5ml Capacity', 'Replaceable Coils', 'Type-C Fast Charge', 'Dual Liquid Compatible'] },
].map((r) => ({ ...r, ...stamp }));

// No passwords in the mock; real auth still goes through Laravel + MySQL
const users = [
    { id: 1, name: 'Admin Vaporix', email: 'admin@vaporix.test', phone: null, role: 'super_admin', status: 'active', created_at: '2026-01-15T00:00:00.000Z' },
    { id: 2, name: 'Kasir Cabang 1', email: 'kasir1@vaporix.test', phone: null, role: 'staff', status: 'active', created_at: '2026-02-10T00:00:00.000Z' },
    { id: 3, name: 'Budi Santoso', email: 'budi@example.com', phone: '+62 812-1111-2222', role: 'customer', status: 'active', created_at: '2026-03-20T00:00:00.000Z' },
    { id: 4, name: 'Siti Aminah', email: 'siti@example.com', phone: '+62 813-3333-4444', role: 'customer', status: 'inactive', created_at: '2026-03-25T00:00:00.000Z' },
];

// orders + order_items. `items` inlines order_items. Mock-only fields not in the SQL yet:
// paid_amount, change_amount, payment_reference, customer_name, staff_name (POS receipt needs them).
const byId = Object.fromEntries(products.map((p) => [p.id, p]));
function onlineOrder(id, number, at, customer, lines, shipping, payment_method, payment_status, status) {
    const items = lines.map(([pid, qty]) => {
        const p = byId[pid];
        return { product_id: pid, product_name: p.name, product_image: p.image, price: p.price, quantity: qty, total: p.price * qty };
    });
    const subtotal = items.reduce((s, i) => s + i.total, 0);
    const created = new Date(at).toISOString();
    const paid = payment_status === 'paid';
    return {
        id, order_number: number, source: 'online', user_id: customer.user_id ?? null, staff_id: null, staff_name: null,
        customer_name: customer.name, shipping_name: customer.name, shipping_phone: customer.phone, shipping_address: customer.address,
        items, subtotal, shipping_cost: shipping, tax_amount: 0, discount_amount: 0, grand_total: subtotal + shipping,
        payment_method, payment_status, paid_at: paid ? created : null, paid_amount: paid ? subtotal + shipping : null,
        change_amount: 0, payment_reference: null, status, notes: null, created_at: created, updated_at: created,
    };
}

const orders = [
    onlineOrder(1, 'ORD-2026-X9T2', '2026-03-31T10:24:00+07:00', { user_id: 3, name: 'Budi Santoso', phone: '+62 812-1111-2222', address: 'Jl. Sudirman No. 10, Jakarta Pusat' }, [[1, 1], [3, 2]], 15000, 'transfer', 'unpaid', 'pending'),
    onlineOrder(2, 'ORD-2026-X9T3', '2026-03-31T09:12:00+07:00', { name: 'Sarah Johnson', phone: '+62 811-2345-6789', address: 'Jl. Kemang Raya No. 8, Jakarta Selatan' }, [[6, 1]], 15000, 'card', 'paid', 'processing'),
    onlineOrder(3, 'ORD-2026-X9T4', '2026-03-30T16:45:00+07:00', { name: 'Ahmad Maulana', phone: '+62 857-4455-6677', address: 'Jl. Pemuda No. 21, Surabaya' }, [[2, 1], [4, 1]], 20000, 'transfer', 'paid', 'shipped'),
    onlineOrder(4, 'ORD-2026-X9T5', '2026-03-29T14:20:00+07:00', { name: 'Dina Lestari', phone: '+62 878-9900-1122', address: 'Jl. Dago No. 45, Bandung' }, [[5, 2]], 12000, 'ewallet', 'paid', 'completed'),
    onlineOrder(5, 'ORD-2026-X9T6', '2026-03-28T11:05:00+07:00', { name: 'Agus Pratama', phone: '+62 896-3344-5566', address: 'Jl. Malioboro No. 3, Yogyakarta' }, [[3, 1]], 12000, 'ewallet', 'unpaid', 'cancelled'),
];

// stock_receipts + stock_receipt_items (restock history). `items` inlines stock_receipt_items.
// stock_after equals the seeded product stock, so the samples line up with the catalog above.
const restock = (id, number, date, time, note, lines) => {
    const items = lines.map(([pid, qty]) => {
        const p = byId[pid];
        return { product_id: pid, product_name: p.name, sku: p.sku, quantity: qty, stock_before: p.stock - qty, stock_after: p.stock };
    });
    const at = new Date(`${date}T${time}:00+07:00`).toISOString();
    return {
        id, receipt_number: number, received_at: date, staff_id: 1, staff_name: 'Admin Vaporix', note,
        total_quantity: items.reduce((s, i) => s + i.quantity, 0), items, created_at: at, updated_at: at,
    };
};
const stock_receipts = [
    restock(1, 'RST-20261201-0001', '2026-12-01', '10:15', 'Kiriman distributor Smok & ElfBar', [[1, 20], [3, 60]]),
    restock(2, 'RST-20261203-0001', '2026-12-03', '14:40', 'Restock GeekVape', [[6, 10], [4, 12]]),
];

// Buku besar: rekening (accounts) and money in/out (ledger_entries).
// payment_methods: which orders.payment_method values land in this account. Mock-only field until the backend exists.
const accounts = [
    { id: 1, name: 'Kas Toko', type: 'cash', account_number: null, opening_balance: 2000000, payment_methods: ['cash'], status: 'active', note: 'Laci kasir', ...stamp },
    { id: 2, name: 'Bank BCA', type: 'bank', account_number: null, opening_balance: 15000000, payment_methods: ['card', 'transfer'], status: 'active', note: null, ...stamp },
    { id: 3, name: 'E-Wallet (QRIS)', type: 'ewallet', account_number: null, opening_balance: 0, payment_methods: ['ewallet'], status: 'active', note: null, ...stamp },
];
// The sample orders already marked paid, so the balances start consistent with Pesanan List
const ledger_entries = backfillOrderEntries(orders, accounts);

// Every change to a product's selling price (edit in Barang) or purchase price (restock)
const product_price_histories = [];

// Filterable product attributes (mirrors the SQL tables attributes / category_attributes / product_attribute_values).
// type: 'range' (number, filtered by buckets), 'enum' (one of options), 'bool' (true/false).
// buckets: inclusive ranges shown as filter chips (keep them contiguous); a missing min/max means open-ended.
const attributes = [
    { id: 1, key: 'battery_mah', label: 'Kapasitas baterai', type: 'range', unit: 'mAh', sort_order: 1, buckets: [{ max: 799, label: '< 800 mAh' }, { min: 800, max: 1200, label: '800–1.200 mAh' }, { min: 1201, label: '> 1.200 mAh' }] },
    { id: 2, key: 'pod_ml', label: 'Kapasitas pod', type: 'range', unit: 'ml', sort_order: 2, buckets: [{ max: 1.9, label: '< 2 ml' }, { min: 2, max: 3, label: '2–3 ml' }, { min: 3.1, label: '> 3 ml' }] },
    { id: 3, key: 'pod_type', label: 'Jenis pod', type: 'enum', sort_order: 3, options: [{ value: 'refillable', label: 'Refillable' }, { value: 'prefilled', label: 'Non-refillable' }] },
    { id: 4, key: 'max_watt', label: 'Daya maksimal', type: 'range', unit: 'W', sort_order: 1, buckets: [{ max: 100, label: '≤ 100 W' }, { min: 101, max: 200, label: '101–200 W' }, { min: 201, label: '> 200 W' }] },
    { id: 5, key: 'battery_type', label: 'Tipe baterai', type: 'enum', sort_order: 2, options: [{ value: 'internal', label: 'Internal' }, { value: '18650', label: '18650' }, { value: '21700', label: '21700' }] },
    { id: 6, key: 'battery_count', label: 'Jumlah baterai', type: 'enum', sort_order: 3, options: [{ value: 'single', label: 'Single' }, { value: 'dual', label: 'Dual' }] },
    { id: 7, key: 'puffs', label: 'Jumlah puff', type: 'range', unit: 'puff', sort_order: 1, buckets: [{ max: 2999, label: '< 3.000' }, { min: 3000, max: 6000, label: '3.000–6.000' }, { min: 6001, label: '> 6.000' }] },
    { id: 8, key: 'flavor', label: 'Rasa', type: 'enum', sort_order: 2, options: [{ value: 'fruit', label: 'Buah' }, { value: 'mint', label: 'Mint' }, { value: 'dessert', label: 'Dessert' }, { value: 'tobacco', label: 'Tembakau' }] },
    { id: 9, key: 'nicotine_mg', label: 'Kadar nikotin', type: 'enum', unit: 'mg', sort_order: 3, options: ['3', '6', '12', '20', '25', '35', '50'].map((v) => ({ value: v, label: `${v} mg` })) },
    { id: 10, key: 'diameter_mm', label: 'Diameter', type: 'enum', sort_order: 1, options: [{ value: '22', label: '22 mm' }, { value: '24', label: '24 mm' }, { value: '25+', label: '25 mm+' }] },
    { id: 11, key: 'coil_deck', label: 'Deck coil', type: 'enum', sort_order: 2, options: [{ value: 'single', label: 'Single coil' }, { value: 'dual', label: 'Dual coil' }] },
    { id: 12, key: 'squonk', label: 'Squonk BF pin', type: 'bool', sort_order: 3 },
    { id: 13, key: 'nicotine_type', label: 'Jenis nikotin', type: 'enum', sort_order: 1, options: [{ value: 'freebase', label: 'Freebase' }, { value: 'salt', label: 'Salt nic' }] },
    { id: 14, key: 'volume_ml', label: 'Volume', type: 'enum', unit: 'ml', sort_order: 4, options: ['30', '60', '100'].map((v) => ({ value: v, label: `${v} ml` })) },
    { id: 15, key: 'flavor_profile', label: 'Profil rasa', type: 'enum', sort_order: 5, options: [{ value: 'fruit', label: 'Buah' }, { value: 'dessert', label: 'Dessert' }, { value: 'menthol', label: 'Menthol' }, { value: 'tobacco', label: 'Tembakau' }] },
].map((r) => ({ unit: null, options: null, buckets: null, ...r, ...stamp }));

// Which filters a category shows. A category also gets its ancestors' attributes (Liquids -> Freebase, Salt Nic).
const category_attributes = [
    [2, [1, 2, 3]],          // Pod System
    [1, [4, 5, 6]],          // Box Mod
    [13, [4, 5, 6]],         // Starter Kit
    [3, [7, 8, 9]],          // Disposable
    [7, [10, 11, 12]],       // RDA
    [14, [10, 11]],          // RTA
    [15, [10]],              // Sub-Ohm Tank
    [12, [13, 9, 14, 15]],   // Liquids (all liquid sub-categories)
].flatMap(([category_id, ids]) => ids.map((attribute_id, i) => ({ category_id, attribute_id, sort_order: i + 1 })));

// Attribute values per product (`attributes` inlines product_attribute_values: { key: value })
const productAttributes = {
    'PRD-001': { battery_mah: 1000, pod_ml: 2, pod_type: 'refillable' },
    'PRD-002': { max_watt: 220, battery_type: '18650', battery_count: 'dual' },
    'PRD-003': { puffs: 5000, flavor: 'fruit', nicotine_mg: '50' },
    'PRD-004': { diameter_mm: '24', coil_deck: 'dual', squonk: true },
    'PRD-005': { battery_mah: 400, pod_ml: 1.5, pod_type: 'refillable' },
    'PRD-006': { max_watt: 80, battery_type: 'internal', battery_count: 'single' },
    'PRD-007': { max_watt: 100, battery_type: '21700', battery_count: 'single' },
    'PRD-008': { battery_mah: 1500, pod_ml: 3.5, pod_type: 'refillable' },
};
products.forEach((p) => { p.attributes = productAttributes[p.sku] ?? {}; });

export default { brands, categories, products, users, orders, stock_receipts, accounts, ledger_entries, product_price_histories, attributes, category_attributes };
