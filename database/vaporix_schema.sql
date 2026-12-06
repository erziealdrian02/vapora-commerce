-- ============================================================
-- VAPORIX — E-Commerce Vape Store
-- Complete Database Schema (MySQL / MariaDB)
-- ============================================================
-- Dibuat berdasarkan analisis lengkap dari semua halaman:
--   Storefront: Home, Shop, Product Detail, Cart, Checkout, Profile, About, Contact
--   Admin Panel: Dashboard, Orders, Products, Categories, Brands, Users, POS, Web Settings
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. TABEL USERS (diperluas dari default Laravel)
-- ============================================================
-- Role: super_admin, staff, customer
-- Status: active, inactive
-- ============================================================
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `email_verified_at` TIMESTAMP NULL DEFAULT NULL,
    `password` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(30) NULL DEFAULT NULL,
    `address` TEXT NULL DEFAULT NULL,
    `role` ENUM('super_admin', 'staff', 'customer') NOT NULL DEFAULT 'customer',
    `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    `avatar` VARCHAR(255) NULL DEFAULT NULL,
    `remember_token` VARCHAR(100) NULL DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 2. TABEL BRANDS (Merek Produk)
-- ============================================================
-- Data: Vaporesso, Smok, ElfBar, GeekVape, Nasty Juice, dll
-- ============================================================
DROP TABLE IF EXISTS `brands`;
CREATE TABLE `brands` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NOT NULL,
    `origin` VARCHAR(100) NULL DEFAULT NULL COMMENT 'Negara Asal: China, Malaysia, UK, dll',
    `logo` VARCHAR(255) NULL DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `brands_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 3. TABEL CATEGORIES (Kategori Produk)
-- ============================================================
-- Data: Box Mod, Pod System, Disposable, E-Liquid Freebase,
--       E-Liquid Salt Nic, Accessories, RDA, Sub-Ohm Kit, AIO System
-- ============================================================
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NOT NULL,
    `description` TEXT NULL DEFAULT NULL,
    `image` VARCHAR(255) NULL DEFAULT NULL,
    `parent_id` BIGINT UNSIGNED NULL DEFAULT NULL COMMENT 'NULL = grup utama (Devices, Atomizers, ...). Dua tingkat saja.',
    `sort_order` INT NOT NULL DEFAULT 0,
    `icon` VARCHAR(50) NULL DEFAULT NULL COMMENT 'Kunci ikon di halaman Kategori toko',
    `legacy_slugs` JSON NULL DEFAULT NULL COMMENT 'Slug lama yang diarahkan ke kategori ini, misal ["aio-system"]',
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `categories_slug_unique` (`slug`),
    KEY `categories_parent_sort_index` (`parent_id`, `sort_order`),
    CONSTRAINT `categories_parent_id_foreign` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 4. TABEL PRODUCTS (Produk)
-- ============================================================
-- Fields berdasarkan data produk di app.js & Products.jsx:
--   name, category, brand, price, originalPrice, stock, 
--   description, image, badge, rating, reviews, specs, status
-- ============================================================
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `sku` VARCHAR(50) NULL DEFAULT NULL COMMENT 'Kode unik produk, misal PRD-001',
    `name` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NOT NULL,
    `category_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `brand_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `description` TEXT NULL DEFAULT NULL,
    `price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    `original_price` DECIMAL(12,2) NULL DEFAULT NULL COMMENT 'Harga sebelum diskon (coret)',
    `cost_price` DECIMAL(12,2) NULL DEFAULT NULL COMMENT 'Harga beli terakhir dari restock (opsional)',
    `stock` INT NOT NULL DEFAULT 0,
    `badge` VARCHAR(50) NULL DEFAULT NULL COMMENT 'Label badge: Best Seller, New, Hot, Sale, Popular',
    `rating` DECIMAL(2,1) NOT NULL DEFAULT 0.0 COMMENT 'Rating rata-rata 0.0 - 5.0',
    `total_reviews` INT NOT NULL DEFAULT 0,
    `image` VARCHAR(255) NULL DEFAULT NULL COMMENT 'Gambar utama produk',
    `status` ENUM('active', 'low_stock', 'out_of_stock', 'draft') NOT NULL DEFAULT 'active',
    `weight` DECIMAL(8,2) NULL DEFAULT NULL COMMENT 'Berat dalam gram, untuk kalkulasi ongkir',
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `products_slug_unique` (`slug`),
    UNIQUE KEY `products_sku_unique` (`sku`),
    KEY `products_category_id_foreign` (`category_id`),
    KEY `products_brand_id_foreign` (`brand_id`),
    KEY `products_status_index` (`status`),
    KEY `products_status_category_price_index` (`status`, `category_id`, `price`),
    CONSTRAINT `products_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
    CONSTRAINT `products_brand_id_foreign` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 5. TABEL PRODUCT_IMAGES (Galeri gambar produk)
-- ============================================================
DROP TABLE IF EXISTS `product_images`;
CREATE TABLE `product_images` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `image_path` VARCHAR(255) NOT NULL,
    `sort_order` INT NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `product_images_product_id_foreign` (`product_id`),
    CONSTRAINT `product_images_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 6. TABEL PRODUCT_SPECS (Spesifikasi Produk)
-- ============================================================
-- Data specs dari products.js: "1000mAh Battery", "2ml Pod Capacity", dll
-- ============================================================
DROP TABLE IF EXISTS `product_specs`;
CREATE TABLE `product_specs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `spec_value` VARCHAR(255) NOT NULL COMMENT 'Misal: 1000mAh Battery, 2ml Pod Capacity',
    `sort_order` INT NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `product_specs_product_id_foreign` (`product_id`),
    CONSTRAINT `product_specs_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 6b. FILTER ATRIBUT PRODUK (data-driven, per kategori)
-- ============================================================
-- attributes: definisi filter. type range = angka dengan bucket chip, enum = pilihan, bool = ya/tidak.
-- category_attributes: filter yang tampil di kategori (sub-kategori juga mewarisi milik grupnya).
-- product_attribute_values: nilai per produk. Angka di value_number (bool = 1/0), pilihan di value_text,
--   dipisah supaya filter & facet count bisa pakai index (attribute_id, value_*, product_id).
-- Menambah filter baru = 1 baris attributes + baris category_attributes + isi nilainya; tanpa ubah kode.
-- ============================================================
DROP TABLE IF EXISTS `attributes`;
CREATE TABLE `attributes` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(50) NOT NULL COMMENT 'Kunci di URL filter, misal battery_mah',
    `label` VARCHAR(100) NOT NULL,
    `type` ENUM('range', 'enum', 'bool') NOT NULL,
    `unit` VARCHAR(20) NULL DEFAULT NULL,
    `options` JSON NULL DEFAULT NULL COMMENT 'enum: [{"value","label"}]',
    `buckets` JSON NULL DEFAULT NULL COMMENT 'range: [{"min","max","label"}], inklusif, tanpa celah',
    `sort_order` INT NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `attributes_key_unique` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `category_attributes`;
CREATE TABLE `category_attributes` (
    `category_id` BIGINT UNSIGNED NOT NULL,
    `attribute_id` BIGINT UNSIGNED NOT NULL,
    `sort_order` INT NOT NULL DEFAULT 0,
    PRIMARY KEY (`category_id`, `attribute_id`),
    KEY `category_attributes_attribute_id_foreign` (`attribute_id`),
    CONSTRAINT `category_attributes_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE,
    CONSTRAINT `category_attributes_attribute_id_foreign` FOREIGN KEY (`attribute_id`) REFERENCES `attributes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `product_attribute_values`;
CREATE TABLE `product_attribute_values` (
    `product_id` BIGINT UNSIGNED NOT NULL,
    `attribute_id` BIGINT UNSIGNED NOT NULL,
    `value_number` DECIMAL(12,3) NULL DEFAULT NULL COMMENT 'range; bool disimpan 1/0',
    `value_text` VARCHAR(100) NULL DEFAULT NULL COMMENT 'enum',
    PRIMARY KEY (`product_id`, `attribute_id`),
    KEY `pav_attribute_number_index` (`attribute_id`, `value_number`, `product_id`),
    KEY `pav_attribute_text_index` (`attribute_id`, `value_text`, `product_id`),
    CONSTRAINT `pav_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
    CONSTRAINT `pav_attribute_id_foreign` FOREIGN KEY (`attribute_id`) REFERENCES `attributes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 7. TABEL PRODUCT_REVIEWS (Review & Rating dari Customer)
-- ============================================================
DROP TABLE IF EXISTS `product_reviews`;
CREATE TABLE `product_reviews` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `rating` TINYINT UNSIGNED NOT NULL COMMENT '1-5 bintang',
    `comment` TEXT NULL DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `product_reviews_product_id_foreign` (`product_id`),
    KEY `product_reviews_user_id_foreign` (`user_id`),
    CONSTRAINT `product_reviews_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
    CONSTRAINT `product_reviews_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 8. TABEL CARTS (Keranjang belanja per user, server-side)
-- ============================================================
DROP TABLE IF EXISTS `carts`;
CREATE TABLE `carts` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NULL DEFAULT NULL COMMENT 'NULL untuk guest cart (session-based)',
    `session_id` VARCHAR(255) NULL DEFAULT NULL COMMENT 'Session ID untuk guest',
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `carts_user_id_foreign` (`user_id`),
    KEY `carts_session_id_index` (`session_id`),
    CONSTRAINT `carts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 9. TABEL CART_ITEMS (Item di dalam keranjang)
-- ============================================================
DROP TABLE IF EXISTS `cart_items`;
CREATE TABLE `cart_items` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `cart_id` BIGINT UNSIGNED NOT NULL,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
    `price` DECIMAL(12,2) NOT NULL COMMENT 'Harga saat ditambahkan ke cart (snapshot)',
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `cart_items_cart_id_foreign` (`cart_id`),
    KEY `cart_items_product_id_foreign` (`product_id`),
    CONSTRAINT `cart_items_cart_id_foreign` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE,
    CONSTRAINT `cart_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 10. TABEL COUPONS (Kupon / Kode Promo)
-- ============================================================
-- Data dari WebSettings: CYBER30 (30% OFF Box Mods), dll
-- ============================================================
DROP TABLE IF EXISTS `coupons`;
CREATE TABLE `coupons` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(50) NOT NULL COMMENT 'Kode kupon unik, misal: CYBER30',
    `description` VARCHAR(255) NULL DEFAULT NULL,
    `type` ENUM('percentage', 'fixed') NOT NULL DEFAULT 'percentage',
    `value` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Nilai diskon (% atau nominal)',
    `min_purchase` DECIMAL(12,2) NULL DEFAULT NULL COMMENT 'Minimum pembelian',
    `max_discount` DECIMAL(12,2) NULL DEFAULT NULL COMMENT 'Batas maksimum potongan (untuk type percentage)',
    `usage_limit` INT NULL DEFAULT NULL COMMENT 'Berapa kali bisa dipakai total',
    `used_count` INT NOT NULL DEFAULT 0,
    `valid_from` DATETIME NULL DEFAULT NULL,
    `valid_until` DATETIME NULL DEFAULT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `coupons_code_unique` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 11. TABEL ORDERS (Pesanan — Online & POS)
-- ============================================================
-- Status: pending, processing, shipped, completed, cancelled
-- Source: online (dari website), pos (dari kasir di toko)
-- Payment Method: transfer, ewallet, cod, cash (untuk POS)
-- ============================================================
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_number` VARCHAR(50) NOT NULL COMMENT 'Nomor order unik, misal: ORD-2026-X9T2',
    `user_id` BIGINT UNSIGNED NULL DEFAULT NULL COMMENT 'Customer yang memesan (NULL untuk POS guest)',
    `staff_id` BIGINT UNSIGNED NULL DEFAULT NULL COMMENT 'Staff/Kasir yang memproses (untuk POS)',
    `source` ENUM('online', 'pos') NOT NULL DEFAULT 'online',
    `customer_name` VARCHAR(255) NULL DEFAULT NULL COMMENT 'Nama pembeli (POS tanpa akun) / snapshot nama penerima',
    `staff_name` VARCHAR(255) NULL DEFAULT NULL COMMENT 'Snapshot nama kasir untuk struk',

    -- Informasi Pengiriman (untuk online order)
    `shipping_name` VARCHAR(255) NULL DEFAULT NULL,
    `shipping_phone` VARCHAR(30) NULL DEFAULT NULL,
    `shipping_address` TEXT NULL DEFAULT NULL,

    -- Kalkulasi Harga
    `subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    `shipping_cost` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    `tax_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT 'PPN 11% untuk POS, atau sesuai kebijakan',
    `discount_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    `grand_total` DECIMAL(12,2) NOT NULL DEFAULT 0.00,

    -- Kupon
    `coupon_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `coupon_code` VARCHAR(50) NULL DEFAULT NULL COMMENT 'Snapshot kode kupon saat dipakai',

    -- Pembayaran
    `payment_method` ENUM('transfer', 'ewallet', 'cod', 'cash', 'card') NOT NULL DEFAULT 'transfer',
    `payment_status` ENUM('unpaid', 'paid', 'refunded') NOT NULL DEFAULT 'unpaid',
    `paid_at` TIMESTAMP NULL DEFAULT NULL,
    `paid_amount` DECIMAL(12,2) NULL DEFAULT NULL COMMENT 'Uang yang diterima (POS tunai bisa lebih dari grand_total)',
    `change_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Kembalian',
    `payment_reference` VARCHAR(100) NULL DEFAULT NULL COMMENT 'No. referensi kartu / transfer / e-wallet',

    -- Status Pesanan
    `status` ENUM('pending', 'processing', 'shipped', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',

    `notes` TEXT NULL DEFAULT NULL COMMENT 'Catatan tambahan dari pembeli',
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `orders_order_number_unique` (`order_number`),
    KEY `orders_user_id_foreign` (`user_id`),
    KEY `orders_staff_id_foreign` (`staff_id`),
    KEY `orders_coupon_id_foreign` (`coupon_id`),
    KEY `orders_status_index` (`status`),
    KEY `orders_payment_status_index` (`payment_status`),
    KEY `orders_source_index` (`source`),
    KEY `orders_created_at_index` (`created_at`),
    CONSTRAINT `orders_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
    CONSTRAINT `orders_staff_id_foreign` FOREIGN KEY (`staff_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
    CONSTRAINT `orders_coupon_id_foreign` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 12. TABEL ORDER_ITEMS (Detail Item di setiap Pesanan)
-- ============================================================
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id` BIGINT UNSIGNED NOT NULL,
    `product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `product_name` VARCHAR(255) NOT NULL COMMENT 'Snapshot nama produk saat order',
    `product_image` VARCHAR(255) NULL DEFAULT NULL COMMENT 'Snapshot gambar produk saat order',
    `price` DECIMAL(12,2) NOT NULL COMMENT 'Harga satuan saat order',
    `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
    `total` DECIMAL(12,2) NOT NULL COMMENT 'price * quantity',
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `order_items_order_id_foreign` (`order_id`),
    KEY `order_items_product_id_foreign` (`product_id`),
    CONSTRAINT `order_items_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
    CONSTRAINT `order_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 13. TABEL ORDER_STATUS_HISTORIES (Riwayat Perubahan Status)
-- ============================================================
DROP TABLE IF EXISTS `order_status_histories`;
CREATE TABLE `order_status_histories` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id` BIGINT UNSIGNED NOT NULL,
    `from_status` VARCHAR(50) NULL DEFAULT NULL,
    `to_status` VARCHAR(50) NOT NULL,
    `note` TEXT NULL DEFAULT NULL,
    `changed_by` BIGINT UNSIGNED NULL DEFAULT NULL COMMENT 'User/Admin yang mengubah status',
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `order_status_histories_order_id_foreign` (`order_id`),
    CONSTRAINT `order_status_histories_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 14. TABEL PAYMENT_PROOFS (Bukti Pembayaran — khusus transfer)
-- ============================================================
DROP TABLE IF EXISTS `payment_proofs`;
CREATE TABLE `payment_proofs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id` BIGINT UNSIGNED NOT NULL,
    `image_path` VARCHAR(255) NOT NULL COMMENT 'File upload bukti transfer',
    `bank_name` VARCHAR(100) NULL DEFAULT NULL,
    `account_name` VARCHAR(255) NULL DEFAULT NULL,
    `amount` DECIMAL(12,2) NULL DEFAULT NULL,
    `verified` BOOLEAN NOT NULL DEFAULT FALSE,
    `verified_by` BIGINT UNSIGNED NULL DEFAULT NULL,
    `verified_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `payment_proofs_order_id_foreign` (`order_id`),
    CONSTRAINT `payment_proofs_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 15. TABEL NEWSLETTER_SUBSCRIBERS (Langganan Newsletter)
-- ============================================================
-- Dari section "Stay in the Loop" di halaman depan
-- ============================================================
DROP TABLE IF EXISTS `newsletter_subscribers`;
CREATE TABLE `newsletter_subscribers` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(255) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `subscribed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `unsubscribed_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `newsletter_subscribers_email_unique` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 16. TABEL CONTACT_MESSAGES (Pesan dari halaman Contact)
-- ============================================================
DROP TABLE IF EXISTS `contact_messages`;
CREATE TABLE `contact_messages` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `subject` VARCHAR(255) NULL DEFAULT NULL,
    `message` TEXT NOT NULL,
    `is_read` BOOLEAN NOT NULL DEFAULT FALSE,
    `replied_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--               CMS / WEB SETTINGS TABLES
-- ============================================================
-- Berdasarkan WebSettings.jsx yang memiliki:
--   - Identitas (nama toko, logo, navbar toggles)
--   - Hero Sliders
--   - Featured Categories (Etalase Produk)
--   - Promo Banners
--   - About Sections
--   - Contact Channels
--   - Google Maps Embed
-- ============================================================

-- ============================================================
-- 17. TABEL WEB_SETTINGS (Pengaturan Umum Website — key/value)
-- ============================================================
DROP TABLE IF EXISTS `web_settings`;
CREATE TABLE `web_settings` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(100) NOT NULL COMMENT 'Misal: web_name, logo_path, maps_embed, show_search_icon, dll',
    `value` LONGTEXT NULL DEFAULT NULL,
    `group` VARCHAR(50) NOT NULL DEFAULT 'general' COMMENT 'general, navbar, seo',
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `web_settings_key_unique` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 18. TABEL HERO_SLIDERS (Slider Beranda)
-- ============================================================
DROP TABLE IF EXISTS `hero_sliders`;
CREATE TABLE `hero_sliders` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `title_line_1` VARCHAR(255) NOT NULL COMMENT 'Baris judul pertama (putih)',
    `title_line_2` VARCHAR(255) NOT NULL COMMENT 'Baris judul kedua (aksen warna)',
    `subtitle` TEXT NULL DEFAULT NULL COMMENT 'Deskripsi bawah slider',
    `image` VARCHAR(255) NULL DEFAULT NULL COMMENT 'Gambar hero (PNG transparan)',
    `button_text` VARCHAR(100) NULL DEFAULT NULL,
    `button_url` VARCHAR(255) NULL DEFAULT NULL,
    `sort_order` INT NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 19. TABEL PROMO_BANNERS (Banner Promo)
-- ============================================================
DROP TABLE IF EXISTS `promo_banners`;
CREATE TABLE `promo_banners` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(255) NOT NULL COMMENT 'Judul promo, misal: 30% OFF Box Mods',
    `description` TEXT NULL DEFAULT NULL,
    `coupon_code` VARCHAR(50) NULL DEFAULT NULL COMMENT 'Kode kupon yang diperlihatkan, misal: CYBER30',
    `image` VARCHAR(255) NULL DEFAULT NULL COMMENT 'Gambar produk promo',
    `button_text` VARCHAR(100) NULL DEFAULT 'Shop Sale',
    `button_url` VARCHAR(255) NULL DEFAULT NULL,
    `sort_order` INT NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 20. TABEL FEATURED_SECTIONS (Etalase Katalog di Beranda)
-- ============================================================
-- Baris etalase produk berdasarkan kategori di homepage
-- ============================================================
DROP TABLE IF EXISTS `featured_sections`;
CREATE TABLE `featured_sections` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(255) NOT NULL COMMENT 'Judul etalase, misal: Featured Products',
    `subtitle` VARCHAR(255) NULL DEFAULT NULL COMMENT 'Sub-judul, misal: Our Collection',
    `category_slug` VARCHAR(255) NULL DEFAULT 'all' COMMENT 'Filter kategori (all = semua campur)',
    `product_limit` INT NOT NULL DEFAULT 6 COMMENT 'Batas jumlah produk ditampilkan',
    `sort_order` INT NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 21. TABEL ABOUT_SECTIONS (Blok Teks Halaman Tentang Kami)
-- ============================================================
DROP TABLE IF EXISTS `about_sections`;
CREATE TABLE `about_sections` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(255) NOT NULL COMMENT 'Judul, misal: Sejarah Perusahaan',
    `subtitle` VARCHAR(255) NULL DEFAULT NULL COMMENT 'Sub-judul, misal: Bagaimana Kami Dibangun',
    `content` LONGTEXT NULL DEFAULT NULL COMMENT 'Isi narasi teks lengkap (mendukung HTML)',
    `image` VARCHAR(255) NULL DEFAULT NULL,
    `sort_order` INT NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 22. TABEL CONTACT_CHANNELS (Daftar Kanal Kontak)
-- ============================================================
-- Type: email, phone, instagram, facebook, link
-- ============================================================
DROP TABLE IF EXISTS `contact_channels`;
CREATE TABLE `contact_channels` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `type` ENUM('email', 'phone', 'instagram', 'facebook', 'link') NOT NULL DEFAULT 'link',
    `value` VARCHAR(255) NOT NULL COMMENT 'Misal: support@vaporix.com, +62 812-xxxx',
    `label` VARCHAR(100) NULL DEFAULT NULL COMMENT 'Label kustom (opsional)',
    `sort_order` INT NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--               LARAVEL SYSTEM TABLES
-- ============================================================

-- 23. Password Reset Tokens
DROP TABLE IF EXISTS `password_reset_tokens`;
CREATE TABLE `password_reset_tokens` (
    `email` VARCHAR(255) NOT NULL,
    `token` VARCHAR(255) NOT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 24. Sessions
DROP TABLE IF EXISTS `sessions`;
CREATE TABLE `sessions` (
    `id` VARCHAR(255) NOT NULL,
    `user_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `ip_address` VARCHAR(45) NULL DEFAULT NULL,
    `user_agent` TEXT NULL DEFAULT NULL,
    `payload` LONGTEXT NOT NULL,
    `last_activity` INT NOT NULL,
    PRIMARY KEY (`id`),
    KEY `sessions_user_id_index` (`user_id`),
    KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 25. Cache
DROP TABLE IF EXISTS `cache`;
CREATE TABLE `cache` (
    `key` VARCHAR(255) NOT NULL,
    `value` MEDIUMTEXT NOT NULL,
    `expiration` INT NOT NULL,
    PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `cache_locks`;
CREATE TABLE `cache_locks` (
    `key` VARCHAR(255) NOT NULL,
    `owner` VARCHAR(255) NOT NULL,
    `expiration` INT NOT NULL,
    PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 26. Jobs
DROP TABLE IF EXISTS `jobs`;
CREATE TABLE `jobs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `queue` VARCHAR(255) NOT NULL,
    `payload` LONGTEXT NOT NULL,
    `attempts` TINYINT UNSIGNED NOT NULL,
    `reserved_at` INT UNSIGNED NULL DEFAULT NULL,
    `available_at` INT UNSIGNED NOT NULL,
    `created_at` INT UNSIGNED NOT NULL,
    PRIMARY KEY (`id`),
    KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `job_batches`;
CREATE TABLE `job_batches` (
    `id` VARCHAR(255) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `total_jobs` INT NOT NULL,
    `pending_jobs` INT NOT NULL,
    `failed_jobs` INT NOT NULL,
    `failed_job_ids` LONGTEXT NOT NULL,
    `options` MEDIUMTEXT NULL DEFAULT NULL,
    `cancelled_at` INT NULL DEFAULT NULL,
    `created_at` INT NOT NULL,
    `finished_at` INT NULL DEFAULT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `failed_jobs`;
CREATE TABLE `failed_jobs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `uuid` VARCHAR(255) NOT NULL,
    `connection` TEXT NOT NULL,
    `queue` TEXT NOT NULL,
    `payload` LONGTEXT NOT NULL,
    `exception` LONGTEXT NOT NULL,
    `failed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 30. TABEL ACCOUNTS (Rekening untuk Buku Besar)
-- ============================================================
-- Kas, bank, e-wallet. payment_methods = metode pembayaran order yang masuk ke rekening ini
-- (satu metode hanya untuk satu rekening aktif).
-- ============================================================
DROP TABLE IF EXISTS `accounts`;
CREATE TABLE `accounts` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `type` ENUM('cash', 'bank', 'ewallet') NOT NULL DEFAULT 'bank',
    `account_number` VARCHAR(50) NULL DEFAULT NULL,
    `opening_balance` DECIMAL(14,2) NOT NULL DEFAULT 0.00 COMMENT 'Saldo sebelum transaksi pertama',
    `payment_methods` JSON NULL DEFAULT NULL COMMENT 'Contoh: ["card","transfer"]',
    `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    `note` TEXT NULL DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `accounts_name_unique` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 28. TABEL STOCK_RECEIPTS (Restock / Barang Masuk)
-- ============================================================
-- Satu baris = satu kali restock (bisa banyak barang sekaligus).
-- Nomor: RST-YYYYMMDD-0001, urut per tanggal masuk.
-- ============================================================
DROP TABLE IF EXISTS `stock_receipts`;
CREATE TABLE `stock_receipts` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `receipt_number` VARCHAR(50) NOT NULL,
    `received_at` DATE NOT NULL COMMENT 'Tanggal barang masuk',
    `staff_id` BIGINT UNSIGNED NULL DEFAULT NULL COMMENT 'Petugas yang mencatat',
    `note` TEXT NULL DEFAULT NULL COMMENT 'Supplier, no. surat jalan, dll',
    `total_quantity` INT UNSIGNED NOT NULL DEFAULT 0,
    `total_cost` DECIMAL(14,2) NULL DEFAULT NULL COMMENT 'Total harga beli; NULL jika tidak ada harga beli yang diisi',
    `paid_account_id` BIGINT UNSIGNED NULL DEFAULT NULL COMMENT 'Rekening yang membayar; NULL = tidak dicatat di buku besar',
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `stock_receipts_receipt_number_unique` (`receipt_number`),
    KEY `stock_receipts_received_at_index` (`received_at`),
    KEY `stock_receipts_staff_id_foreign` (`staff_id`),
    KEY `stock_receipts_paid_account_id_foreign` (`paid_account_id`),
    CONSTRAINT `stock_receipts_staff_id_foreign` FOREIGN KEY (`staff_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
    CONSTRAINT `stock_receipts_paid_account_id_foreign` FOREIGN KEY (`paid_account_id`) REFERENCES `accounts` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 29. Detail barang per restock (stok sebelum/sesudah untuk audit)
DROP TABLE IF EXISTS `stock_receipt_items`;
CREATE TABLE `stock_receipt_items` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `stock_receipt_id` BIGINT UNSIGNED NOT NULL,
    `product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `product_name` VARCHAR(255) NOT NULL COMMENT 'Snapshot nama produk',
    `sku` VARCHAR(50) NULL DEFAULT NULL COMMENT 'Snapshot SKU',
    `quantity` INT UNSIGNED NOT NULL,
    `stock_before` INT NOT NULL,
    `stock_after` INT NOT NULL,
    `unit_cost` DECIMAL(12,2) NULL DEFAULT NULL COMMENT 'Harga beli per unit (opsional)',
    `cost_before` DECIMAL(12,2) NULL DEFAULT NULL COMMENT 'Harga beli terakhir sebelum restock ini, untuk melihat kenaikan',
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `stock_receipt_items_stock_receipt_id_foreign` (`stock_receipt_id`),
    KEY `stock_receipt_items_product_id_foreign` (`product_id`),
    CONSTRAINT `stock_receipt_items_stock_receipt_id_foreign` FOREIGN KEY (`stock_receipt_id`) REFERENCES `stock_receipts` (`id`) ON DELETE CASCADE,
    CONSTRAINT `stock_receipt_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 31. TABEL LEDGER_ENTRIES (Buku Besar: uang masuk / keluar per rekening)
-- ============================================================
-- Otomatis dari order lunas (masuk), refund / batal lunas (keluar) dan restock yang dibayar (keluar).
-- Transfer antar rekening = dua baris (keluar + masuk) dengan reference_number TRF-... yang sama.
-- Nomor: BB-YYYYMMDD-0001, urut per tanggal.
-- ============================================================
DROP TABLE IF EXISTS `ledger_entries`;
CREATE TABLE `ledger_entries` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `entry_number` VARCHAR(50) NOT NULL,
    `entry_date` DATE NOT NULL,
    `account_id` BIGINT UNSIGNED NOT NULL,
    `direction` ENUM('in', 'out') NOT NULL,
    `amount` DECIMAL(14,2) NOT NULL,
    `category` VARCHAR(50) NOT NULL COMMENT 'Penjualan, Pembelian stok, Gaji, Transfer, ...',
    `description` VARCHAR(255) NOT NULL,
    `reference_type` ENUM('order', 'stock_receipt', 'transfer') NULL DEFAULT NULL COMMENT 'NULL = dicatat manual',
    `reference_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `reference_number` VARCHAR(50) NULL DEFAULT NULL COMMENT 'Snapshot: ORD-..., RST-..., TRF-...',
    `staff_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `ledger_entries_entry_number_unique` (`entry_number`),
    KEY `ledger_entries_account_date_index` (`account_id`, `entry_date`),
    KEY `ledger_entries_reference_index` (`reference_type`, `reference_id`),
    KEY `ledger_entries_staff_id_foreign` (`staff_id`),
    CONSTRAINT `ledger_entries_account_id_foreign` FOREIGN KEY (`account_id`) REFERENCES `accounts` (`id`) ON DELETE RESTRICT,
    CONSTRAINT `ledger_entries_staff_id_foreign` FOREIGN KEY (`staff_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 32. TABEL PRODUCT_PRICE_HISTORIES (Riwayat harga jual & harga beli)
-- ============================================================
DROP TABLE IF EXISTS `product_price_histories`;
CREATE TABLE `product_price_histories` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `product_name` VARCHAR(255) NOT NULL COMMENT 'Snapshot nama produk',
    `field` ENUM('price', 'original_price', 'cost_price') NOT NULL,
    `old_value` DECIMAL(12,2) NULL DEFAULT NULL,
    `new_value` DECIMAL(12,2) NULL DEFAULT NULL,
    `source` ENUM('edit', 'restock') NOT NULL COMMENT 'edit = Manajemen Barang, restock = harga beli dari restock',
    `reference_type` VARCHAR(50) NULL DEFAULT NULL,
    `reference_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `reference_number` VARCHAR(50) NULL DEFAULT NULL,
    `staff_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `product_price_histories_product_created_index` (`product_id`, `created_at`),
    CONSTRAINT `product_price_histories_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL,
    CONSTRAINT `product_price_histories_staff_id_foreign` FOREIGN KEY (`staff_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 27. Migrations (Laravel internal)
DROP TABLE IF EXISTS `migrations`;
CREATE TABLE `migrations` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `migration` VARCHAR(255) NOT NULL,
    `batch` INT NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
--               SEED DATA (Data Awal)
-- ============================================================

-- Web Settings Defaults
INSERT INTO `web_settings` (`key`, `value`, `group`, `created_at`, `updated_at`) VALUES
('web_name', 'Lunar Vape', 'general', NOW(), NOW()),
('logo_path', NULL, 'general', NOW(), NOW()),
('maps_embed', '<iframe src="https://www.google.com/maps/embed?pb=..."></iframe>', 'general', NOW(), NOW()),
('show_search_icon', '1', 'navbar', NOW(), NOW()),
('show_cart_icon', '1', 'navbar', NOW(), NOW()),
('show_profile_icon', '1', 'navbar', NOW(), NOW()),
('about_background_image', NULL, 'general', NOW(), NOW());

-- Default Admin User (password: password)
-- Same four accounts as database/seeders/UserSeeder.php and the mock seed (Budi = id 3 owns sample order ORD-2026-X9T2)
INSERT INTO `users` (`name`, `email`, `email_verified_at`, `password`, `phone`, `address`, `role`, `status`, `created_at`, `updated_at`) VALUES
('Admin Vaporix', 'admin@vaporix.test', NOW(), '$2y$12$hash_placeholder_replace_me', NULL, NULL, 'super_admin', 'active', NOW(), NOW()),
('Kasir Cabang 1', 'kasir1@vaporix.test', NOW(), '$2y$12$hash_placeholder_replace_me', NULL, NULL, 'staff', 'active', NOW(), NOW()),
('Budi Santoso', 'budi@example.com', NOW(), '$2y$12$hash_placeholder_replace_me', '+62 812-1111-2222', 'Jl. Sudirman No. 10, Jakarta Pusat', 'customer', 'active', NOW(), NOW()),
('Siti Aminah', 'siti@example.com', NULL, '$2y$12$hash_placeholder_replace_me', '+62 813-3333-4444', 'Jl. Gatot Subroto No. 25, Bandung', 'customer', 'inactive', NOW(), NOW());

-- Brands
INSERT INTO `brands` (`name`, `slug`, `origin`, `created_at`, `updated_at`) VALUES
('Vaporesso', 'vaporesso', 'China', NOW(), NOW()),
('Smok', 'smok', 'China', NOW(), NOW()),
('ElfBar', 'elfbar', 'China', NOW(), NOW()),
('GeekVape', 'geekvape', 'China', NOW(), NOW()),
('Nasty Juice', 'nasty-juice', 'Malaysia', NOW(), NOW()),
('Dinner Lady', 'dinner-lady', 'UK', NOW(), NOW());

-- Categories
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `sort_order`, `icon`, `legacy_slugs`, `created_at`, `updated_at`) VALUES
(6, 'Accessories', 'accessories', NULL, 4, 'accessory', NULL, NOW(), NOW()),
(10, 'Devices', 'devices', NULL, 1, 'device', NULL, NOW(), NOW()),
(11, 'Atomizers', 'atomizers', NULL, 2, 'atomizer', NULL, NOW(), NOW()),
(12, 'Liquids', 'liquids', NULL, 3, 'liquid', NULL, NOW(), NOW()),
(1, 'Box Mod', 'box-mod', 10, 2, 'mod', NULL, NOW(), NOW()),
(2, 'Pod System', 'pod-system', 10, 1, 'pod', '["aio-system"]', NOW(), NOW()),
(3, 'Disposable', 'disposable', 10, 4, 'disposable', NULL, NOW(), NOW()),
(4, 'Freebase', 'freebase', 12, 1, 'liquid', '["e-liquid-freebase"]', NOW(), NOW()),
(5, 'Salt Nic', 'salt-nic', 12, 2, 'liquid', '["e-liquid-salt-nic"]', NOW(), NOW()),
(7, 'RDA', 'rda', 11, 1, 'rda', NULL, NOW(), NOW()),
(13, 'Starter Kit', 'starter-kit', 10, 3, 'kit', '["sub-ohm-kit"]', NOW(), NOW()),
(14, 'RTA', 'rta', 11, 2, 'rda', NULL, NOW(), NOW()),
(15, 'Sub-Ohm Tank', 'sub-ohm-tank', 11, 3, 'tank', NULL, NOW(), NOW()),
(16, 'Coil', 'coil', 6, 1, 'coil', NULL, NOW(), NOW()),
(17, 'Cartridge/Pod', 'cartridge-pod', 6, 2, 'pod', NULL, NOW(), NOW()),
(18, 'Battery', 'battery', 6, 3, 'battery', NULL, NOW(), NOW()),
(19, 'Charger', 'charger', 6, 4, 'charger', NULL, NOW(), NOW()),
(20, 'Cotton & Wire', 'cotton-wire', 6, 5, 'coil', NULL, NOW(), NOW());

-- Products (harga dalam Rupiah)
INSERT INTO `products` (`sku`, `name`, `slug`, `category_id`, `brand_id`, `description`, `price`, `original_price`, `stock`, `badge`, `rating`, `total_reviews`, `image`, `status`, `created_at`, `updated_at`) VALUES
('PRD-001', 'Nebula X Pro', 'nebula-x-pro', 2, 2, 'Ultra-compact pod system with advanced mesh coil technology delivering exceptional flavor. 1000mAh battery, adjustable airflow, and sleek LED indicator. Perfect for MTL and restricted DTL vaping.', 289000, 349000, 45, 'Best Seller', 4.8, 234, '/img/product-pod.png', 'active', NOW(), NOW()),
('PRD-002', 'Cyber Pulse 220W', 'cyber-pulse-220w', 1, 1, 'Powered by dual 18650 batteries with an advanced chipset supporting VW/TC/Bypass modes. 1.3" TFT color display, zinc alloy construction, and intelligent coil recognition.', 749000, 899000, 45, 'New', 4.9, 156, '/img/product-boxmod.png', 'active', NOW(), NOW()),
('PRD-003', 'Neon Drift 5000', 'neon-drift-5000', 3, 3, 'Pre-filled with 12ml of premium e-liquid, delivering up to 5000 puffs. 10 vibrant flavors with draw-activated firing. No charging, no refilling.', 99000, NULL, 120, NULL, 4.5, 412, '/img/product-disposable.png', 'active', NOW(), NOW()),
('PRD-004', 'Quantum Coil RDA', 'quantum-coil-rda', 7, 4, 'Postless build deck with deep juice well, honeycomb airflow system, and 810 resin drip tip. 304 stainless steel with gold-plated 510 pin.', 249000, 299000, 30, 'Hot', 4.7, 189, '/img/product-rda.png', 'active', NOW(), NOW()),
('PRD-005', 'Eclipse Mini Pod', 'eclipse-mini-pod', 2, 2, 'Ultra-portable and featherlight. 400mAh battery, auto-draw activation, and magnetic pod connection. The perfect companion for vapers on the go.', 189000, NULL, 60, NULL, 4.3, 98, '/img/product-pod.png', 'active', NOW(), NOW()),
('PRD-006', 'Storm Breaker Kit', 'storm-breaker-kit', 13, 4, 'Powerful 80W mod with top-fill sub-ohm tank. Supports regular and mesh coils. 3000mAh internal battery, 5-click safety lock, and OLED display.', 429000, 549000, 25, 'Sale', 4.6, 267, '/img/product-boxmod.png', 'active', NOW(), NOW()),
('PRD-007', 'Phantom Cloud X', 'phantom-cloud-x', 1, 1, 'Single 21700 battery mod with 100W output, ergonomic grip, and advanced safety protections. Includes 4ml mesh coil tank.', 499000, NULL, 35, NULL, 4.4, 143, '/img/product-boxmod.png', 'active', NOW(), NOW()),
('PRD-008', 'Infinity Loop AIO', 'infinity-loop-aio', 2, 2, 'All-In-One system with replaceable coils, 1500mAh battery, and 3.5ml capacity. Compatible with freebase and nicotine salt e-liquids.', 349000, 449000, 40, 'Popular', 4.6, 321, '/img/product-disposable.png', 'active', NOW(), NOW());

-- Product Specs
INSERT INTO `product_specs` (`product_id`, `spec_value`, `sort_order`) VALUES
-- Nebula X Pro (id=1)
(1, '1000mAh Battery', 1), (1, '2ml Pod Capacity', 2), (1, 'Mesh Coil 0.8Ω', 3), (1, 'Type-C Charging', 4), (1, 'Adjustable Airflow', 5),
-- Cyber Pulse 220W (id=2)
(2, '220W Max Output', 1), (2, 'Dual 18650', 2), (2, '1.3" TFT Screen', 3), (2, 'TC/VW/Bypass', 4), (2, 'Zinc Alloy Body', 5),
-- Neon Drift 5000 (id=3)
(3, '5000 Puffs', 1), (3, '12ml E-liquid', 2), (3, '550mAh Battery', 3), (3, 'Draw-Activated', 4), (3, '10 Flavors', 5),
-- Quantum Coil RDA (id=4)
(4, 'Postless Deck', 1), (4, '24mm Diameter', 2), (4, 'Honeycomb Airflow', 3), (4, '810 Drip Tip', 4), (4, 'Gold-Plated 510', 5),
-- Eclipse Mini Pod (id=5)
(5, '400mAh Battery', 1), (5, '1.5ml Pod', 2), (5, 'Auto-Draw', 3), (5, 'Magnetic Pod', 4), (5, 'LED Indicator', 5),
-- Storm Breaker Kit (id=6)
(6, '80W Output', 1), (6, '3000mAh Battery', 2), (6, '5ml Tank', 3), (6, 'Top-Fill Design', 4), (6, 'OLED Display', 5),
-- Phantom Cloud X (id=7)
(7, '100W Output', 1), (7, 'Single 21700', 2), (7, '4ml Tank', 3), (7, 'Mesh Coil', 4), (7, 'Ergonomic Design', 5),
-- Infinity Loop AIO (id=8)
(8, '1500mAh Battery', 1), (8, '3.5ml Capacity', 2), (8, 'Replaceable Coils', 3), (8, 'Type-C Fast Charge', 4), (8, 'Dual Liquid Compatible', 5);

-- Filterable attributes (range = buckets, enum = options, bool = 1/0 in value_number)
INSERT INTO `attributes` (`id`, `key`, `label`, `type`, `unit`, `options`, `buckets`, `sort_order`, `created_at`, `updated_at`) VALUES
(1, 'battery_mah', 'Kapasitas baterai', 'range', 'mAh', NULL, '[{"max":799,"label":"< 800 mAh"},{"min":800,"max":1200,"label":"800–1.200 mAh"},{"min":1201,"label":"> 1.200 mAh"}]', 1, NOW(), NOW()),
(2, 'pod_ml', 'Kapasitas pod', 'range', 'ml', NULL, '[{"max":1.9,"label":"< 2 ml"},{"min":2,"max":3,"label":"2–3 ml"},{"min":3.1,"label":"> 3 ml"}]', 2, NOW(), NOW()),
(3, 'pod_type', 'Jenis pod', 'enum', NULL, '[{"value":"refillable","label":"Refillable"},{"value":"prefilled","label":"Non-refillable"}]', NULL, 3, NOW(), NOW()),
(4, 'max_watt', 'Daya maksimal', 'range', 'W', NULL, '[{"max":100,"label":"≤ 100 W"},{"min":101,"max":200,"label":"101–200 W"},{"min":201,"label":"> 200 W"}]', 1, NOW(), NOW()),
(5, 'battery_type', 'Tipe baterai', 'enum', NULL, '[{"value":"internal","label":"Internal"},{"value":"18650","label":"18650"},{"value":"21700","label":"21700"}]', NULL, 2, NOW(), NOW()),
(6, 'battery_count', 'Jumlah baterai', 'enum', NULL, '[{"value":"single","label":"Single"},{"value":"dual","label":"Dual"}]', NULL, 3, NOW(), NOW()),
(7, 'puffs', 'Jumlah puff', 'range', 'puff', NULL, '[{"max":2999,"label":"< 3.000"},{"min":3000,"max":6000,"label":"3.000–6.000"},{"min":6001,"label":"> 6.000"}]', 1, NOW(), NOW()),
(8, 'flavor', 'Rasa', 'enum', NULL, '[{"value":"fruit","label":"Buah"},{"value":"mint","label":"Mint"},{"value":"dessert","label":"Dessert"},{"value":"tobacco","label":"Tembakau"}]', NULL, 2, NOW(), NOW()),
(9, 'nicotine_mg', 'Kadar nikotin', 'enum', 'mg', '[{"value":"3","label":"3 mg"},{"value":"6","label":"6 mg"},{"value":"12","label":"12 mg"},{"value":"20","label":"20 mg"},{"value":"25","label":"25 mg"},{"value":"35","label":"35 mg"},{"value":"50","label":"50 mg"}]', NULL, 3, NOW(), NOW()),
(10, 'diameter_mm', 'Diameter', 'enum', NULL, '[{"value":"22","label":"22 mm"},{"value":"24","label":"24 mm"},{"value":"25+","label":"25 mm+"}]', NULL, 1, NOW(), NOW()),
(11, 'coil_deck', 'Deck coil', 'enum', NULL, '[{"value":"single","label":"Single coil"},{"value":"dual","label":"Dual coil"}]', NULL, 2, NOW(), NOW()),
(12, 'squonk', 'Squonk BF pin', 'bool', NULL, NULL, NULL, 3, NOW(), NOW()),
(13, 'nicotine_type', 'Jenis nikotin', 'enum', NULL, '[{"value":"freebase","label":"Freebase"},{"value":"salt","label":"Salt nic"}]', NULL, 1, NOW(), NOW()),
(14, 'volume_ml', 'Volume', 'enum', 'ml', '[{"value":"30","label":"30 ml"},{"value":"60","label":"60 ml"},{"value":"100","label":"100 ml"}]', NULL, 4, NOW(), NOW()),
(15, 'flavor_profile', 'Profil rasa', 'enum', NULL, '[{"value":"fruit","label":"Buah"},{"value":"dessert","label":"Dessert"},{"value":"menthol","label":"Menthol"},{"value":"tobacco","label":"Tembakau"}]', NULL, 5, NOW(), NOW());

-- Filters per category (a category also gets its parent group's)
INSERT INTO `category_attributes` (`category_id`, `attribute_id`, `sort_order`) VALUES
(2, 1, 1),
(2, 2, 2),
(2, 3, 3),
(1, 4, 1),
(1, 5, 2),
(1, 6, 3),
(13, 4, 1),
(13, 5, 2),
(13, 6, 3),
(3, 7, 1),
(3, 8, 2),
(3, 9, 3),
(7, 10, 1),
(7, 11, 2),
(7, 12, 3),
(14, 10, 1),
(14, 11, 2),
(15, 10, 1),
(12, 13, 1),
(12, 9, 2),
(12, 14, 3),
(12, 15, 4);

INSERT INTO `product_attribute_values` (`product_id`, `attribute_id`, `value_number`, `value_text`) VALUES
(1, 1, 1000, NULL),
(1, 2, 2, NULL),
(1, 3, NULL, 'refillable'),
(2, 4, 220, NULL),
(2, 5, NULL, '18650'),
(2, 6, NULL, 'dual'),
(3, 7, 5000, NULL),
(3, 8, NULL, 'fruit'),
(3, 9, NULL, '50'),
(4, 10, NULL, '24'),
(4, 11, NULL, 'dual'),
(4, 12, 1, NULL),
(5, 1, 400, NULL),
(5, 2, 1.5, NULL),
(5, 3, NULL, 'refillable'),
(6, 4, 80, NULL),
(6, 5, NULL, 'internal'),
(6, 6, NULL, 'single'),
(7, 4, 100, NULL),
(7, 5, NULL, '21700'),
(7, 6, NULL, 'single'),
(8, 1, 1500, NULL),
(8, 2, 3.5, NULL),
(8, 3, NULL, 'refillable');

-- Hero Sliders
INSERT INTO `hero_sliders` (`title_line_1`, `title_line_2`, `subtitle`, `image`, `button_text`, `button_url`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
('Elevate Your', 'Vaping Experience', 'Cutting-edge vape technology crafted for performance enthusiasts. Premium devices, exceptional flavor.', '/img/hero.png', 'Shop Now', '/shop', 1, TRUE, NOW(), NOW()),
('Meet The', 'Aurora Pro', 'Discover the next generation of pod systems. Unmatched battery life and absolute purity of flavor in a sleek design.', '/img/hero-2.png', 'View Details', '/product/1', 2, TRUE, NOW(), NOW());

-- Promo Banners
INSERT INTO `promo_banners` (`title`, `description`, `coupon_code`, `image`, `button_text`, `button_url`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
('30% OFF Box Mods', 'Upgrade your setup with premium box mods at a huge discount.', 'CYBER30', '/img/product-boxmod.png', 'Shop Sale', '/shop', 1, TRUE, NOW(), NOW()),
('Bundle & Save 20%', 'Get a complete pod system bundle including your choice of 3 premium e-liquids.', NULL, '/img/product-pod.png', 'Shop Bundles', '/shop', 2, TRUE, NOW(), NOW());

-- Featured Sections
INSERT INTO `featured_sections` (`title`, `subtitle`, `category_slug`, `product_limit`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
('Featured Products', 'Our Collection', 'all', 6, 1, TRUE, NOW(), NOW());

-- About Sections
INSERT INTO `about_sections` (`title`, `subtitle`, `content`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
('Sejarah Perusahaan', 'Bagaimana Kami Dibangun', 'Vaporix was founded in 2026 with a singular vision: to provide vapers with the highest quality devices and e-liquids on the market.', 1, TRUE, NOW(), NOW());

-- Contact Channels
INSERT INTO `contact_channels` (`type`, `value`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
('email', 'support@vaporix.com', 1, TRUE, NOW(), NOW()),
('phone', '+62 812-3456-7890', 2, TRUE, NOW(), NOW());

-- Contoh restock (stock_after = stok di seed produk)
INSERT INTO `stock_receipts` (`receipt_number`, `received_at`, `staff_id`, `note`, `total_quantity`, `created_at`, `updated_at`) VALUES
('RST-20261201-0001', '2026-12-01', 1, 'Kiriman distributor Smok & ElfBar', 80, '2026-12-01 10:15:00', '2026-12-01 10:15:00'),
('RST-20261203-0001', '2026-12-03', 1, 'Restock GeekVape', 22, '2026-12-03 14:40:00', '2026-12-03 14:40:00');

INSERT INTO `stock_receipt_items` (`stock_receipt_id`, `product_id`, `product_name`, `sku`, `quantity`, `stock_before`, `stock_after`, `created_at`, `updated_at`) VALUES
(1, 1, 'Nebula X Pro', 'PRD-001', 20, 25, 45, '2026-12-01 10:15:00', '2026-12-01 10:15:00'),
(1, 3, 'Neon Drift 5000', 'PRD-003', 60, 60, 120, '2026-12-01 10:15:00', '2026-12-01 10:15:00'),
(2, 6, 'Storm Breaker Kit', 'PRD-006', 10, 15, 25, '2026-12-03 14:40:00', '2026-12-03 14:40:00'),
(2, 4, 'Quantum Coil RDA', 'PRD-004', 12, 18, 30, '2026-12-03 14:40:00', '2026-12-03 14:40:00');

-- Rekening buku besar (sama dengan seed mock)
INSERT INTO `accounts` (`name`, `type`, `account_number`, `opening_balance`, `payment_methods`, `status`, `note`, `created_at`, `updated_at`) VALUES
('Kas Toko', 'cash', NULL, 2000000.00, '["cash"]', 'active', 'Laci kasir', NOW(), NOW()),
('Bank BCA', 'bank', NULL, 15000000.00, '["card","transfer"]', 'active', NULL, NOW(), NOW()),
('E-Wallet (QRIS)', 'ewallet', NULL, 0.00, '["ewallet"]', 'active', NULL, NOW(), NOW());

-- Sample orders (same as resources/js/mock/seed.js). Timestamps are UTC, the app timezone.
INSERT INTO `orders` (`id`, `order_number`, `user_id`, `staff_id`, `source`, `customer_name`, `staff_name`, `shipping_name`, `shipping_phone`, `shipping_address`, `subtotal`, `shipping_cost`, `tax_amount`, `discount_amount`, `grand_total`, `payment_method`, `payment_status`, `paid_at`, `paid_amount`, `change_amount`, `payment_reference`, `status`, `notes`, `created_at`, `updated_at`) VALUES
(1, 'ORD-2026-X9T2', 3, NULL, 'online', 'Budi Santoso', NULL, 'Budi Santoso', '+62 812-1111-2222', 'Jl. Sudirman No. 10, Jakarta Pusat', 487000.00, 15000.00, 0.00, 0.00, 502000.00, 'transfer', 'unpaid', NULL, NULL, 0.00, NULL, 'pending', NULL, '2026-03-31 03:24:00', '2026-03-31 03:24:00'),
(2, 'ORD-2026-X9T3', NULL, NULL, 'online', 'Sarah Johnson', NULL, 'Sarah Johnson', '+62 811-2345-6789', 'Jl. Kemang Raya No. 8, Jakarta Selatan', 429000.00, 15000.00, 0.00, 0.00, 444000.00, 'card', 'paid', '2026-03-31 02:12:00', 444000.00, 0.00, NULL, 'processing', NULL, '2026-03-31 02:12:00', '2026-03-31 02:12:00'),
(3, 'ORD-2026-X9T4', NULL, NULL, 'online', 'Ahmad Maulana', NULL, 'Ahmad Maulana', '+62 857-4455-6677', 'Jl. Pemuda No. 21, Surabaya', 998000.00, 20000.00, 0.00, 0.00, 1018000.00, 'transfer', 'paid', '2026-03-30 09:45:00', 1018000.00, 0.00, NULL, 'shipped', NULL, '2026-03-30 09:45:00', '2026-03-30 09:45:00'),
(4, 'ORD-2026-X9T5', NULL, NULL, 'online', 'Dina Lestari', NULL, 'Dina Lestari', '+62 878-9900-1122', 'Jl. Dago No. 45, Bandung', 378000.00, 12000.00, 0.00, 0.00, 390000.00, 'ewallet', 'paid', '2026-03-29 07:20:00', 390000.00, 0.00, NULL, 'completed', NULL, '2026-03-29 07:20:00', '2026-03-29 07:20:00'),
(5, 'ORD-2026-X9T6', NULL, NULL, 'online', 'Agus Pratama', NULL, 'Agus Pratama', '+62 896-3344-5566', 'Jl. Malioboro No. 3, Yogyakarta', 99000.00, 12000.00, 0.00, 0.00, 111000.00, 'ewallet', 'unpaid', NULL, NULL, 0.00, NULL, 'cancelled', NULL, '2026-03-28 04:05:00', '2026-03-28 04:05:00');

INSERT INTO `order_items` (`order_id`, `product_id`, `product_name`, `product_image`, `price`, `quantity`, `total`, `created_at`, `updated_at`) VALUES
(1, 1, 'Nebula X Pro', '/img/product-pod.png', 289000.00, 1, 289000.00, '2026-03-31 03:24:00', '2026-03-31 03:24:00'),
(1, 3, 'Neon Drift 5000', '/img/product-disposable.png', 99000.00, 2, 198000.00, '2026-03-31 03:24:00', '2026-03-31 03:24:00'),
(2, 6, 'Storm Breaker Kit', '/img/product-boxmod.png', 429000.00, 1, 429000.00, '2026-03-31 02:12:00', '2026-03-31 02:12:00'),
(3, 2, 'Cyber Pulse 220W', '/img/product-boxmod.png', 749000.00, 1, 749000.00, '2026-03-30 09:45:00', '2026-03-30 09:45:00'),
(3, 4, 'Quantum Coil RDA', '/img/product-rda.png', 249000.00, 1, 249000.00, '2026-03-30 09:45:00', '2026-03-30 09:45:00'),
(4, 5, 'Eclipse Mini Pod', '/img/product-pod.png', 189000.00, 2, 378000.00, '2026-03-29 07:20:00', '2026-03-29 07:20:00'),
(5, 3, 'Neon Drift 5000', '/img/product-disposable.png', 99000.00, 1, 99000.00, '2026-03-28 04:05:00', '2026-03-28 04:05:00');

-- Buku besar: the paid sample orders, posted to the account that takes their payment method
INSERT INTO `ledger_entries` (`entry_number`, `entry_date`, `account_id`, `direction`, `amount`, `category`, `description`, `reference_type`, `reference_id`, `reference_number`, `staff_id`, `created_at`, `updated_at`) VALUES
('BB-20260329-0001', '2026-03-29', 3, 'in', 390000.00, 'Penjualan', 'Pembayaran pesanan ORD-2026-X9T5', 'order', 4, 'ORD-2026-X9T5', NULL, '2026-03-29 07:20:00', '2026-03-29 07:20:00'),
('BB-20260330-0001', '2026-03-30', 2, 'in', 1018000.00, 'Penjualan', 'Pembayaran pesanan ORD-2026-X9T4', 'order', 3, 'ORD-2026-X9T4', NULL, '2026-03-30 09:45:00', '2026-03-30 09:45:00'),
('BB-20260331-0001', '2026-03-31', 2, 'in', 444000.00, 'Penjualan', 'Pembayaran pesanan ORD-2026-X9T3', 'order', 2, 'ORD-2026-X9T3', NULL, '2026-03-31 02:12:00', '2026-03-31 02:12:00');

-- Coupon Sample
INSERT INTO `coupons` (`code`, `description`, `type`, `value`, `is_active`, `created_at`, `updated_at`) VALUES
('CYBER30', '30% OFF for Box Mods', 'percentage', 30.00, TRUE, NOW(), NOW());
