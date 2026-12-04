// Initial mock data, copied from the seed section of database/vaporix_schema.sql.
// Keep the two in sync when either changes.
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

const categories = [
    { id: 1, name: 'Box Mod', slug: 'box-mod' },
    { id: 2, name: 'Pod System', slug: 'pod-system' },
    { id: 3, name: 'Disposable', slug: 'disposable' },
    { id: 4, name: 'E-Liquid Freebase', slug: 'e-liquid-freebase' },
    { id: 5, name: 'E-Liquid Salt Nic', slug: 'e-liquid-salt-nic' },
    { id: 6, name: 'Accessories', slug: 'accessories' },
    { id: 7, name: 'RDA', slug: 'rda' },
    { id: 8, name: 'Sub-Ohm Kit', slug: 'sub-ohm-kit' },
    { id: 9, name: 'AIO System', slug: 'aio-system' },
].map((r) => ({ ...r, ...stamp }));

// `specs` inlines the product_specs table (spec_value ordered by sort_order)
const products = [
    { id: 1, sku: 'PRD-001', name: 'Nebula X Pro', slug: 'nebula-x-pro', category_id: 2, brand_id: 2, price: 49.99, original_price: 69.99, stock: 45, badge: 'Best Seller', rating: 4.8, total_reviews: 234, image: '/img/product-pod.png', status: 'active',
        description: 'Ultra-compact pod system with advanced mesh coil technology delivering exceptional flavor. 1000mAh battery, adjustable airflow, and sleek LED indicator. Perfect for MTL and restricted DTL vaping.',
        specs: ['1000mAh Battery', '2ml Pod Capacity', 'Mesh Coil 0.8Ω', 'Type-C Charging', 'Adjustable Airflow'] },
    { id: 2, sku: 'PRD-002', name: 'Cyber Pulse 220W', slug: 'cyber-pulse-220w', category_id: 1, brand_id: 1, price: 129.99, original_price: 159.99, stock: 45, badge: 'New', rating: 4.9, total_reviews: 156, image: '/img/product-boxmod.png', status: 'active',
        description: 'Powered by dual 18650 batteries with an advanced chipset supporting VW/TC/Bypass modes. 1.3" TFT color display, zinc alloy construction, and intelligent coil recognition.',
        specs: ['220W Max Output', 'Dual 18650', '1.3" TFT Screen', 'TC/VW/Bypass', 'Zinc Alloy Body'] },
    { id: 3, sku: 'PRD-003', name: 'Neon Drift 5000', slug: 'neon-drift-5000', category_id: 3, brand_id: 3, price: 19.99, original_price: null, stock: 120, badge: null, rating: 4.5, total_reviews: 412, image: '/img/product-disposable.png', status: 'active',
        description: 'Pre-filled with 12ml of premium e-liquid, delivering up to 5000 puffs. 10 vibrant flavors with draw-activated firing. No charging, no refilling.',
        specs: ['5000 Puffs', '12ml E-liquid', '550mAh Battery', 'Draw-Activated', '10 Flavors'] },
    { id: 4, sku: 'PRD-004', name: 'Quantum Coil RDA', slug: 'quantum-coil-rda', category_id: 7, brand_id: 4, price: 44.99, original_price: 54.99, stock: 30, badge: 'Hot', rating: 4.7, total_reviews: 189, image: '/img/product-rda.png', status: 'active',
        description: 'Postless build deck with deep juice well, honeycomb airflow system, and 810 resin drip tip. 304 stainless steel with gold-plated 510 pin.',
        specs: ['Postless Deck', '24mm Diameter', 'Honeycomb Airflow', '810 Drip Tip', 'Gold-Plated 510'] },
    { id: 5, sku: 'PRD-005', name: 'Eclipse Mini Pod', slug: 'eclipse-mini-pod', category_id: 2, brand_id: 2, price: 34.99, original_price: null, stock: 60, badge: null, rating: 4.3, total_reviews: 98, image: '/img/product-pod.png', status: 'active',
        description: 'Ultra-portable and featherlight. 400mAh battery, auto-draw activation, and magnetic pod connection. The perfect companion for vapers on the go.',
        specs: ['400mAh Battery', '1.5ml Pod', 'Auto-Draw', 'Magnetic Pod', 'LED Indicator'] },
    { id: 6, sku: 'PRD-006', name: 'Storm Breaker Kit', slug: 'storm-breaker-kit', category_id: 8, brand_id: 4, price: 74.99, original_price: 99.99, stock: 25, badge: 'Sale', rating: 4.6, total_reviews: 267, image: '/img/product-boxmod.png', status: 'active',
        description: 'Powerful 80W mod with top-fill sub-ohm tank. Supports regular and mesh coils. 3000mAh internal battery, 5-click safety lock, and OLED display.',
        specs: ['80W Output', '3000mAh Battery', '5ml Tank', 'Top-Fill Design', 'OLED Display'] },
    { id: 7, sku: 'PRD-007', name: 'Phantom Cloud X', slug: 'phantom-cloud-x', category_id: 1, brand_id: 1, price: 89.99, original_price: null, stock: 35, badge: null, rating: 4.4, total_reviews: 143, image: '/img/product-boxmod.png', status: 'active',
        description: 'Single 21700 battery mod with 100W output, ergonomic grip, and advanced safety protections. Includes 4ml mesh coil tank.',
        specs: ['100W Output', 'Single 21700', '4ml Tank', 'Mesh Coil', 'Ergonomic Design'] },
    { id: 8, sku: 'PRD-008', name: 'Infinity Loop AIO', slug: 'infinity-loop-aio', category_id: 9, brand_id: 2, price: 59.99, original_price: 79.99, stock: 40, badge: 'Popular', rating: 4.6, total_reviews: 321, image: '/img/product-disposable.png', status: 'active',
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

export default { brands, categories, products, users };
