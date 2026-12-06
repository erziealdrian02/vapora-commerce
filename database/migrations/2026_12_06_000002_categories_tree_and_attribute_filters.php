<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Two-level categories + data-driven product attribute filters (same as database/patches/2026-12-06_kategori_dan_filter.sql).
 * Skipped where categories.parent_id already exists: a fresh database (the baseline already has the new schema)
 * or a prod database where the patch was run by hand.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('categories', 'parent_id')) {
            return;
        }

        DB::unprepared(<<<'SQL'
-- 1. Kolom baru di categories (parent = grup utama, 2 tingkat)
ALTER TABLE `categories`
    ADD COLUMN `parent_id` BIGINT UNSIGNED NULL DEFAULT NULL COMMENT 'NULL = grup utama (Devices, Atomizers, ...). Dua tingkat saja.' AFTER `image`,
    ADD COLUMN `sort_order` INT NOT NULL DEFAULT 0 AFTER `parent_id`,
    ADD COLUMN `icon` VARCHAR(50) NULL DEFAULT NULL COMMENT 'Kunci ikon di halaman Kategori toko' AFTER `sort_order`,
    ADD COLUMN `legacy_slugs` JSON NULL DEFAULT NULL COMMENT 'Slug lama yang diarahkan ke kategori ini, misal ["aio-system"]' AFTER `icon`,
    ADD KEY `categories_parent_sort_index` (`parent_id`, `sort_order`),
    ADD CONSTRAINT `categories_parent_id_foreign` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL;

-- 2. Index baru di products (filter toko: status + kategori + harga)
ALTER TABLE `products`
    ADD KEY `products_status_category_price_index` (`status`, `category_id`, `price`);

-- 3. Data kategori
-- 3a. Grup utama dulu (sub-kategori menunjuk ke sini)
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `sort_order`, `icon`, `legacy_slugs`, `created_at`, `updated_at`) VALUES
(10, 'Devices', 'devices', NULL, 1, 'device', NULL, NOW(), NOW()),
(11, 'Atomizers', 'atomizers', NULL, 2, 'atomizer', NULL, NOW(), NOW()),
(12, 'Liquids', 'liquids', NULL, 3, 'liquid', NULL, NOW(), NOW());

-- 3b. Kategori lama masuk ke grupnya (Freebase & Salt Nic ganti nama/slug, slug lama tetap diarahkan)
UPDATE `categories` SET `parent_id` = 10, `sort_order` = 2, `icon` = 'mod', `updated_at` = NOW() WHERE `id` = 1;
UPDATE `categories` SET `parent_id` = 10, `sort_order` = 1, `icon` = 'pod', `legacy_slugs` = '["aio-system"]', `updated_at` = NOW() WHERE `id` = 2;
UPDATE `categories` SET `parent_id` = 10, `sort_order` = 4, `icon` = 'disposable', `updated_at` = NOW() WHERE `id` = 3;
UPDATE `categories` SET `name` = 'Freebase', `slug` = 'freebase', `parent_id` = 12, `sort_order` = 1, `icon` = 'liquid', `legacy_slugs` = '["e-liquid-freebase"]', `updated_at` = NOW() WHERE `id` = 4;
UPDATE `categories` SET `name` = 'Salt Nic', `slug` = 'salt-nic', `parent_id` = 12, `sort_order` = 2, `icon` = 'liquid', `legacy_slugs` = '["e-liquid-salt-nic"]', `updated_at` = NOW() WHERE `id` = 5;
UPDATE `categories` SET `parent_id` = NULL, `sort_order` = 4, `icon` = 'accessory', `updated_at` = NOW() WHERE `id` = 6;
UPDATE `categories` SET `parent_id` = 11, `sort_order` = 1, `icon` = 'rda', `updated_at` = NOW() WHERE `id` = 7;

-- 3c. Sub-kategori baru
INSERT INTO `categories` (`id`, `name`, `slug`, `parent_id`, `sort_order`, `icon`, `legacy_slugs`, `created_at`, `updated_at`) VALUES
(13, 'Starter Kit', 'starter-kit', 10, 3, 'kit', '["sub-ohm-kit"]', NOW(), NOW()),
(14, 'RTA', 'rta', 11, 2, 'rda', NULL, NOW(), NOW()),
(15, 'Sub-Ohm Tank', 'sub-ohm-tank', 11, 3, 'tank', NULL, NOW(), NOW()),
(16, 'Coil', 'coil', 6, 1, 'coil', NULL, NOW(), NOW()),
(17, 'Cartridge/Pod', 'cartridge-pod', 6, 2, 'pod', NULL, NOW(), NOW()),
(18, 'Battery', 'battery', 6, 3, 'battery', NULL, NOW(), NOW()),
(19, 'Charger', 'charger', 6, 4, 'charger', NULL, NOW(), NOW()),
(20, 'Cotton & Wire', 'cotton-wire', 6, 5, 'coil', NULL, NOW(), NOW());

-- 3d. Produk dari kategori yang dihapus pindah dulu (Sub-Ohm Kit -> Starter Kit, AIO System -> Pod System),
--     baru kategorinya dihapus. Semua produk ikut, bukan hanya PRD-006/PRD-008.
UPDATE `products` SET `category_id` = 13, `updated_at` = NOW() WHERE `category_id` = 8;
UPDATE `products` SET `category_id` = 2, `updated_at` = NOW() WHERE `category_id` = 9;
DELETE FROM `categories` WHERE `id` IN (8, 9);

-- 4. Tabel filter atribut
CREATE TABLE IF NOT EXISTS `attributes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `key` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Kunci di URL filter, misal battery_mah',
  `label` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('range','enum','bool') COLLATE utf8mb4_unicode_ci NOT NULL,
  `unit` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `options` json DEFAULT NULL COMMENT 'enum: [{"value","label"}]',
  `buckets` json DEFAULT NULL COMMENT 'range: [{"min","max","label"}], inklusif, tanpa celah',
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `attributes_key_unique` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `category_attributes` (
  `category_id` bigint unsigned NOT NULL,
  `attribute_id` bigint unsigned NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`category_id`,`attribute_id`),
  KEY `category_attributes_attribute_id_foreign` (`attribute_id`),
  CONSTRAINT `category_attributes_attribute_id_foreign` FOREIGN KEY (`attribute_id`) REFERENCES `attributes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `category_attributes_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `product_attribute_values` (
  `product_id` bigint unsigned NOT NULL,
  `attribute_id` bigint unsigned NOT NULL,
  `value_number` decimal(12,3) DEFAULT NULL COMMENT 'range; bool disimpan 1/0',
  `value_text` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'enum',
  PRIMARY KEY (`product_id`,`attribute_id`),
  KEY `pav_attribute_number_index` (`attribute_id`,`value_number`,`product_id`),
  KEY `pav_attribute_text_index` (`attribute_id`,`value_text`,`product_id`),
  CONSTRAINT `pav_attribute_id_foreign` FOREIGN KEY (`attribute_id`) REFERENCES `attributes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `pav_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Isi filter atribut
INSERT IGNORE INTO `attributes` VALUES (1,'battery_mah','Kapasitas baterai','range','mAh',NULL,'[{\"max\": 799, \"label\": \"< 800 mAh\"}, {\"max\": 1200, \"min\": 800, \"label\": \"800ÔÇô1.200 mAh\"}, {\"min\": 1201, \"label\": \"> 1.200 mAh\"}]',1,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(2,'pod_ml','Kapasitas pod','range','ml',NULL,'[{\"max\": 1.9, \"label\": \"< 2 ml\"}, {\"max\": 3, \"min\": 2, \"label\": \"2ÔÇô3 ml\"}, {\"min\": 3.1, \"label\": \"> 3 ml\"}]',2,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(3,'pod_type','Jenis pod','enum',NULL,'[{\"label\": \"Refillable\", \"value\": \"refillable\"}, {\"label\": \"Non-refillable\", \"value\": \"prefilled\"}]',NULL,3,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(4,'max_watt','Daya maksimal','range','W',NULL,'[{\"max\": 100, \"label\": \"Ôëñ 100 W\"}, {\"max\": 200, \"min\": 101, \"label\": \"101ÔÇô200 W\"}, {\"min\": 201, \"label\": \"> 200 W\"}]',1,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(5,'battery_type','Tipe baterai','enum',NULL,'[{\"label\": \"Internal\", \"value\": \"internal\"}, {\"label\": \"18650\", \"value\": \"18650\"}, {\"label\": \"21700\", \"value\": \"21700\"}]',NULL,2,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(6,'battery_count','Jumlah baterai','enum',NULL,'[{\"label\": \"Single\", \"value\": \"single\"}, {\"label\": \"Dual\", \"value\": \"dual\"}]',NULL,3,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(7,'puffs','Jumlah puff','range','puff',NULL,'[{\"max\": 2999, \"label\": \"< 3.000\"}, {\"max\": 6000, \"min\": 3000, \"label\": \"3.000ÔÇô6.000\"}, {\"min\": 6001, \"label\": \"> 6.000\"}]',1,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(8,'flavor','Rasa','enum',NULL,'[{\"label\": \"Buah\", \"value\": \"fruit\"}, {\"label\": \"Mint\", \"value\": \"mint\"}, {\"label\": \"Dessert\", \"value\": \"dessert\"}, {\"label\": \"Tembakau\", \"value\": \"tobacco\"}]',NULL,2,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(9,'nicotine_mg','Kadar nikotin','enum','mg','[{\"label\": \"3 mg\", \"value\": \"3\"}, {\"label\": \"6 mg\", \"value\": \"6\"}, {\"label\": \"12 mg\", \"value\": \"12\"}, {\"label\": \"20 mg\", \"value\": \"20\"}, {\"label\": \"25 mg\", \"value\": \"25\"}, {\"label\": \"35 mg\", \"value\": \"35\"}, {\"label\": \"50 mg\", \"value\": \"50\"}]',NULL,3,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(10,'diameter_mm','Diameter','enum',NULL,'[{\"label\": \"22 mm\", \"value\": \"22\"}, {\"label\": \"24 mm\", \"value\": \"24\"}, {\"label\": \"25 mm+\", \"value\": \"25+\"}]',NULL,1,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(11,'coil_deck','Deck coil','enum',NULL,'[{\"label\": \"Single coil\", \"value\": \"single\"}, {\"label\": \"Dual coil\", \"value\": \"dual\"}]',NULL,2,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(12,'squonk','Squonk BF pin','bool',NULL,NULL,NULL,3,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(13,'nicotine_type','Jenis nikotin','enum',NULL,'[{\"label\": \"Freebase\", \"value\": \"freebase\"}, {\"label\": \"Salt nic\", \"value\": \"salt\"}]',NULL,1,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(14,'volume_ml','Volume','enum','ml','[{\"label\": \"30 ml\", \"value\": \"30\"}, {\"label\": \"60 ml\", \"value\": \"60\"}, {\"label\": \"100 ml\", \"value\": \"100\"}]',NULL,4,'2026-12-06 05:52:15','2026-12-06 05:52:15'),(15,'flavor_profile','Profil rasa','enum',NULL,'[{\"label\": \"Buah\", \"value\": \"fruit\"}, {\"label\": \"Dessert\", \"value\": \"dessert\"}, {\"label\": \"Menthol\", \"value\": \"menthol\"}, {\"label\": \"Tembakau\", \"value\": \"tobacco\"}]',NULL,5,'2026-12-06 05:52:15','2026-12-06 05:52:15');

INSERT IGNORE INTO `category_attributes` VALUES (1,4,1),(1,5,2),(1,6,3),(2,1,1),(2,2,2),(2,3,3),(3,7,1),(3,8,2),(3,9,3),(7,10,1),(7,11,2),(7,12,3),(12,9,2),(12,13,1),(12,14,3),(12,15,4),(13,4,1),(13,5,2),(13,6,3),(14,10,1),(14,11,2),(15,10,1);

-- Nilai atribut untuk 8 produk seed (product_id 1-8)
INSERT IGNORE INTO `product_attribute_values` VALUES (1,1,1000.000,NULL),(1,2,2.000,NULL),(1,3,NULL,'refillable'),(2,4,220.000,NULL),(2,5,NULL,'18650'),(2,6,NULL,'dual'),(3,7,5000.000,NULL),(3,8,NULL,'fruit'),(3,9,NULL,'50'),(4,10,NULL,'24'),(4,11,NULL,'dual'),(4,12,1.000,NULL),(5,1,400.000,NULL),(5,2,1.500,NULL),(5,3,NULL,'refillable'),(6,4,80.000,NULL),(6,5,NULL,'internal'),(6,6,NULL,'single'),(7,4,100.000,NULL),(7,5,NULL,'21700'),(7,6,NULL,'single'),(8,1,1500.000,NULL),(8,2,3.500,NULL),(8,3,NULL,'refillable');

SQL);
    }

    public function down(): void
    {
        // Schema only: the category/product data changes of up() are not reverted
        Schema::dropIfExists('product_attribute_values');
        Schema::dropIfExists('category_attributes');
        Schema::dropIfExists('attributes');

        Schema::table('products', function ($table) {
            $table->dropIndex('products_status_category_price_index');
        });
        Schema::table('categories', function ($table) {
            $table->dropForeign('categories_parent_id_foreign');
            $table->dropIndex('categories_parent_sort_index');
            $table->dropColumn(['parent_id', 'sort_order', 'icon', 'legacy_slugs']);
        });
    }
};
