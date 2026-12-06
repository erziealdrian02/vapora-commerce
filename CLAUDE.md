# Lunar Vape (repo: vapora-commerce)

E-commerce vape store. Laravel 13 + Inertia 2 + React (JSX) + Tailwind v3, MySQL via Laragon.
The store was renamed from Vaporix to **Lunar Vape**. Old names remain only where changing them breaks something: seed accounts (`*@vaporix.test`, the "Admin Vaporix" name), the SQL file name, the `vaporix_last_order` localStorage key and the old static prototype in `vape-store/`. Keep those unless someone decides otherwise.

**Store contact data** (name, address, map pin, opening hours, Instagram, WhatsApp, email) lives in `STORE` in `resources/js/config/brand.js`; About, Contact, the footer and the WebSettings default read it. Values marked `TODO` are placeholders. Never hardcode these in a page.

## Run

```bash
npm install           # needs @vitejs/plugin-react ^6 (Vite 8); v4 breaks npm install
npm run dev           # or `npm run build` after every frontend change
php artisan serve     # http://localhost is Laragon's directory index, not this app
```

Admin login: `admin@vaporix.test` / `password` (set by `php artisan db:seed`).

## Data: currently a MOCK, not the database

Admin CRUD and the storefront read and write **one mock DB in the browser**, not MySQL.

```
Admin page (Barang / Kategori / Merek / User)
   └─ db.insert / db.update / db.remove      resources/js/mock/db.js
        └─ localStorage "lunar_mock_db_v1"    (seeded from resources/js/mock/seed.js)
             └─ useTable() / useStoreProducts() re-render admin + storefront (other tabs too)
```

- `mock/seed.js` is a copy of the seed section of `database/vaporix_schema.sql`. **Change one, change the other.**
- Rows use the SQL column names (`category_id`, `original_price`, `total_reviews`, ...). Keep that so swapping in the real API is only a change inside `db.js`.
- Deleting a category or brand sets `products.category_id` / `brand_id` to null, matching the schema's `ON DELETE SET NULL`.
- `status: 'draft'` hides a product from the storefront.
- The "Reset data mock" button in the admin header restores the seed.
- Data lives per browser. It is not shared between people, and clearing site data wipes it.
- **POS** (`Admin/POS.jsx`) sells from the mock: payment (cash/card/ewallet/transfer, the `orders.payment_method` enum) → `orders` row with `source: 'pos'` → stock decremented → receipt (`Components/PosReceipt.jsx`).
  - `orders.items` inlines `order_items`.
  - Order fields the POS needs (`paid_amount`, `change_amount`, `payment_reference`, `customer_name`, `staff_name`) are columns of `orders` in the SQL too.
  - Money math is done in cents.
- **Receipt printing**: `PrintArea` portals a copy of the receipt to `<body>`, and the `@media print` rule in `app.css` hides everything else. Always print through `printReceipt()`, never a bare `window.print()`: it measures the receipt and sets `@page { size: 80mm <height>mm }`, so the paper fits the receipt instead of A4. The print copy therefore stays rendered off-screen (`left: -10000px`) rather than `display: none`. Paper width is 58 or 80 mm (per-device `localStorage` key `pos_paper`). For printing with no dialog, run Chrome with `--kiosk-printing` and set the thermal printer as the default.
- **Pesanan List** (`Admin/Orders.jsx`) reads the same `orders` table: online and POS orders. Each row is an accordion showing items, totals, payment, shipping or cashier details, status and payment-status selects, and a receipt reprint for paid orders. The seed has 5 sample online orders.
- **Restock** lives in its own sidebar group, **Stock**, as two pages. Restock (`Admin/Restock.jsx`, `/admin/restock`) is the form only, with a sticky save bar. Riwayat Restock (`Admin/RestockHistory.jsx`, `/admin/restock/history`) is the history only. After saving, the form redirects to `/admin/restock/history?open=<id>`. The nav uses `getNavClass(path, exact)` so the two links don't both light up. Restock records goods received into `stock_receipts`. Rows have `items` inlined, matching the SQL tables `stock_receipts` + `stock_receipt_items`.
  - Each receipt holds one or many products with a quantity each, numbered `RST-YYYYMMDD-0001` per received date.
  - Saving adds the quantities to `products.stock`. An `out_of_stock` product goes back to `active`.
  - Each item stores `stock_before`/`stock_after` for audit.
  - History is grouped per day with the total units received.
  - There is no edit or undo yet. A wrong entry must be corrected with another restock or in Barang.
  - "+ Barang baru" creates a product from inside a restock: `ProductFormDialog` with `restock`. The product is saved with stock 0, and its incoming quantity is pre-filled in the restock list, so the history shows `0 → n`. If the restock is never saved, the product stays at stock 0.
- Mock is at v6 (v6 = Indonesian category group names, renamed only where the name was still the old English one; same rule in migration `2026_12_06_000003`).
- **Schema changes to the mock**: bump `VERSION` in `db.js` and add a step in `migrate()`, so browsers that already hold saved data get the new rows without losing edits.
- **Buku Besar** (`Admin/Ledger.jsx`, `/admin/ledger`): mock tables `accounts` (rekening) and `ledger_entries` (money in/out). Write through `lib/ledger.js`, never `db.insert` directly; pure rules (numbering, balances, backfill) are in `mock/ledgerRules.js`.
  - Automatic entries: order becomes paid (POS checkout, Pesanan List) = in; refund or back to unpaid = out of the same account; restock "Dibayar dari" = out. Which account takes a sale comes from `accounts.payment_methods` (one active account per method). Automatic entries can't be edited or deleted; correct them at the source or with a manual entry.
  - A transfer is two entries sharing a `TRF-...` reference_number. Totals across all accounts leave transfers out.
- **Prices**: the selling price is changed only in Barang (`ProductFormDialog`). Restock takes an optional purchase price per line (`unit_cost`, prefilled from `products.cost_price` = last purchase price). Both kinds of change go to `product_price_histories` (shown in the Barang edit dialog). No average cost / HPP yet: only "naik/turun" tracking.
- **Product images**: picked as a file in `ProductFormDialog`, shrunk to 800px WebP and stored as a data URL in `products.image` (seed rows keep `/img/...` paths). The SQL column is `VARCHAR(255)`: with the backend, upload the file to storage and keep only the path. If localStorage is full, `db.js` fires `SAVE_FAILED` and AdminLayout shows an error toast.
- **Shop categories & filters** (`/shop/{group?}/{sub?}`, `Pages/VapeStore/Shop.jsx`, `/categories`). All logic is in `lib/catalog.js` (pure functions, checked in the browser for now; `shortcut:` it filters in the browser, move it to SQL with the backend).
  - Categories are two levels: `categories.parent_id` null = group (Devices, Atomizers, Liquids, Accessories), otherwise a sub-category. `sort_order` orders chips, `icon` is the key for the `/categories` grid, `legacy_slugs` makes old URLs redirect (`/shop/aio-system` → `/shop/devices/pod-system`). Products normally sit in a sub-category; a group page shows its own products plus its children's.
  - Filters are data-driven: `attributes` (`type` range with `buckets`, enum with `options`, bool), `category_attributes` (which filters a category shows; a sub-category also gets its group's), and `products.attributes` (`{ battery_mah: 1000, pod_type: 'refillable' }`, = SQL `product_attribute_values`). Range buckets are inclusive with an explicit label and no gaps.
  - Price, brand (only brands that have products in the category), rating 4+, promo and in stock are global and not in `attributes`.
  - Facets: OR inside a group, AND across groups; a group's counts ignore its own selection. Options that would give 0 are disabled. The sheet is a list when there are ≤5 groups, two panels above that. The desktop sidebar (`DesktopFilters`) uses the same definitions.
  - All state is in the URL (`?brand=smok&battery_mah=800-1200&sort=terlaris&promo=1`). Changing sub-category keeps only the params the new category understands.
  - Add a category: Admin → Kategori (pick "Induk" for a sub-category), or seed + SQL. Add a filter: one `attributes` row + `category_attributes` rows, then fill values in Barang ("Atribut filter" in `ProductFormDialog`). No code change. Keep `mock/seed.js` and the SQL INSERTs in sync.
  - "Terlaris" ranks by units in mock `orders`. Liquids and Accessories have no products yet, so their chips stay hidden on `/shop`.
- Not mocked yet (still hardcoded in the page): WebSettings. On the dashboard, "Stok Menipis" (`stock < 10`), "Menunggu Diproses" and the "Pesanan Belum Diproses" list (`status: 'pending'`, oldest first) read the mock, the same orders as Pesanan List and POS.
  - Their "−1 dari kemarin" badges compare with a per-browser daily snapshot in localStorage `lunar_kpi_daily` (no stock or status history exists yet).
- **Exception: dashboard sales use real MySQL, not the mock.** The "Ringkasan Penjualan" chart and the "Pendapatan" and "Order Hari Ini" cards call `GET /api/admin/sales/summary` (`Admin/SalesSummaryController`, logic in `app/Sales/SalesSummary.php`), which runs a `GROUP BY` on the MySQL `orders` table. So orders made in the mock POS do **not** show up there.
  - Counted as a sale: `status != cancelled`, `payment_status != refunded`, and (`paid` or `completed`). Bucketed by `created_at` in Asia/Jakarta, weeks start Monday, max 120 points, max 5 years, 60 s cache.
  - Dev data: `php artisan sales:demo` writes ~2 years of `DEMO-xxxxxx` orders ending today (production needs `--force`, for demo servers); `--clear` removes them.
  - `database/lunar_vape_demo.sql` = full demo database (schema + seed + real password hashes + DEMO orders + migrations rows), generated: import `vaporix_schema.sql` into an empty DB, `db:seed`, `sales:demo`, insert a `migrations` row for **every** file in `database/migrations` (batch 1, so prod's `migrate` doesn't re-run them), `mysqldump` (volatile Laravel tables structure only). Regenerate it after schema or seed changes; don't hand-edit.
  - The granularity rules exist twice: `SalesSummary.php` and `resources/js/lib/sales.js`. Change both (tests: `tests/Unit/SalesSummaryTest.php`).
  - `compare=previous` shifts calendar ranges by whole months (KPI cards); `compare=weekday` (chart, daily/hourly) shifts by the smallest multiple of 7 days so weekdays line up. While a range includes now, the comparison stops at the same elapsed time and the response's `compareUntil` drives the "s/d 14:30" text.
  - Daily buckets carry `ma7` (trailing 7-day average; AOV as sum/sum over the window) for the "Rata-rata 7 hari" toggle.
- Login/auth uses the real MySQL `users` table. The mock `users` table is separate and has no passwords.

**Moving to the real backend later:** add Laravel models/controllers/routes for each table, then replace the bodies of `db.all/insert/update/remove` with API calls. Pages should not need changes.

## Database (MySQL, Laragon)

- DB `vapor_dev`, credentials in `.env`. **Check `.env` before any artisan command that touches the DB**: it may point to the production host. Override with `DB_HOST=127.0.0.1 DB_USERNAME=root DB_PASSWORD=... DB_DATABASE=vapor_dev php artisan ...` for local work. The mysql client is at `C:\laragon\bin\mysql\mysql-8.0.30-winx64\bin\mysql.exe`.
- The schema lives in `database/vaporix_schema.sql` (38 tables + seed) **and** in Laravel migrations. Keep both in step.
- **Migrations (`php artisan migrate`) are how schema changes reach prod.**
  - `2026_12_05_000010` … `000290_create_<table>_table`: one Schema-builder migration per store table (29). They were generated from `lunar_vape_demo.sql` and ordered by foreign key: lookup tables first, then `products`/`orders`, then their child tables. Each starts with `if (Schema::hasTable(...)) return;`, so on databases imported from SQL (prod) they are no-ops. On an empty database `php artisan migrate` builds a schema verified identical to `lunar_vape_demo.sql`: columns, types, defaults, collations, comments, 101 indexes and 29 FKs. The only difference is `cache`/`cache_locks`, which come from Laravel's own `0001_*` migration (`expiration` bigint + index).
  - New laptop: create an empty DB, `php artisan migrate`. Data is separate: import `lunar_vape_demo.sql` instead, or run `db:seed` (users) + `sales:demo` (orders).
  - Never edit an existing migration to change a table. Add a new one.
  - `2026_12_06_000002_categories_tree_and_attribute_filters` is the 6 Dec patch (`database/patches/2026-12-06_kategori_dan_filter.sql`). It skips itself if `categories.parent_id` already exists, so it is safe whether or not the patch was run by hand on prod.
- **New table or column:**
  1. `php artisan make:migration ...`. Make it idempotent with `Schema::hasTable` / `hasColumn` when prod might already have it.
  2. Update `vaporix_schema.sql` with the same change.
  3. Update the mock (`seed.js`, plus a `migrate()` step in `db.js`) if the admin uses the table.
  4. Regenerate `lunar_vape_demo.sql`.
  5. On prod: `php artisan migrate --force`.
- Migrations carry schema, not data. Catalog seed data still comes from importing the SQL file. The users come from `db:seed`.
- **Never run `migrate:fresh` or `migrate:rollback` against a database with real data.** The table migrations' `down()` drops each store table.
- `.env` points to the **prod** database. Test migrations against a throwaway local DB by overriding the env: `DB_HOST=127.0.0.1 DB_DATABASE=zz_test DB_USERNAME=root DB_PASSWORD=... php artisan migrate`. Check the target with `php artisan db:show` first.
- The SQL file's user rows have placeholder password hashes. Run `php artisan db:seed` after importing.

## Money: Rupiah only

- Every price is **whole rupiah** (integer, no cents) in the mock, the SQL seed and the MySQL `products` table. Never reintroduce `$` or `toFixed(2)`.
- Format with `resources/js/lib/money.js`: `rupiah(289000)` gives "Rp 289.000", `rupiahShort` gives "Rp 48,2 jt" for charts, and `toRupiah()` rounds input.
- Price level is deliberately affordable for an Indonesian vape shop: pods Rp 189–289rb, box mods Rp 499–749rb, disposables Rp 99rb.
- Shipping is a flat Rp 15.000, free from Rp 500.000. POS adds PPN 11%, rounded to the rupiah.
- The cart lives in `localStorage` key `lunar_cart_idr`. The old `vaporix_cart` held USD snapshots and was dropped on purpose.
- Mock migration v3 (`db.js`):
  - Seed products get the new prices.
  - User-made rows under 10.000 are treated as USD and converted. Larger values are assumed to already be rupiah.
  - Old USD orders are repriced from the new list.

## Design rules (storefront and shared tokens)

Tokens are in `tailwind.config.js`. Use the token names, not hex values.

| Token | Use |
|---|---|
| `dark` `deep` `surface` `raised` `border` | ink neutrals from the logo's night backdrop |
| `primary` (cyan `#4FD8EB`) + `text-on-primary` | actions: main button, active link, selection. **Never `text-white` on `bg-primary`** |
| `accent` (magenta `#E255C4`) | **discounts only**: sale price, "30% off" |
| `text-primary` / `text-secondary` / `text-muted` | the only three text colors |

- No glow, gradients, colored shadows, blurred blobs, `animate-pulse`, `transition-all` or `hover:scale`. The only neon is the logo.

## Logo system (LUNAR)

- All logo files are hand-built SVG vectors in `public/assets/logos/` (no raster, no embedded images, no fonts; text is paths). They are generated from one source; edit shapes consistently across files.
- Paths live only in `resources/js/config/brand.js` (`LOGOS`, `LOGO_HEIGHTS`, `BRAND.name/kana`). Render with `<BrandLogo variant size background tone />` (`Components/BrandLogo.jsx`). Never hardcode a logo path in a page.
  - `variant`: `icon` | `horizontal` | `stacked` | `emblem`; `size`: `sm` | `md` | `lg`; `background`: `dark` (neon) | `light` (ink); `tone`: `white` | `mono` (horizontal only).
- Placement: storefront navbar = horizontal (icon below `sm`), footer = horizontal lg, admin sidebar = horizontal, admin mobile header = icon, login/register = stacked (`GuestLayout`, default), forgot/reset/confirm/verify = horizontal (`<GuestLayout logo="horizontal">`), Breeze profile nav = horizontal light, POS receipt = monochrome, favicon + boot splash in `app.blade.php` (these two paths are in Blade because it can't import `brand.js`).
- `BrandMark.jsx` and `ApplicationLogo.jsx` are deprecated wrappers around `BrandLogo`; nothing uses them now.
- Type: Inter at weights 400/500 (600 at most), JetBrains Mono (`font-mono`) for specs, SKUs and codes. Sentence case. No uppercase tracked labels.
- Signature details: mono spec readout (`1000mAh · 2ml · 0.8Ω`), cyan corner brackets on the hero spec panel, ルナーベイプ in small muted text.
- Copy: storefront and admin UI text in Indonesian. Category groups are Indonesian (Perangkat, Atomizer, Liquid, Aksesoris; slugs stay English); product-type sub-categories (Pod System, Box Mod), product and brand names stay English. Home, Contact, Product, Cart and Checkout still have English copy. No exclamation marks, no hype, no claims we can't back up. Confirmed claims: same-day dispatch before 2 PM, 100% authentic, 50K+ vapers, 4.9 rating. "24/7 support" is **not** true.
- The admin pages have not had the design pass yet (they still use `font-bold`, uppercase headers and `rounded-3xl`). Match their existing style when editing them, or do a proper pass.

## Code conventions

- Admin dialogs: `Components/AdminDialog.jsx` (`AdminDialog`, `ConfirmDelete`, `RowActions`, `inputClass`). Don't use `Components/Modal.jsx` in admin; it is the white Breeze modal used by Profile.
- The add/edit product form is `Components/ProductFormDialog.jsx`, shared by Barang and Restock. Change product fields there, not in the pages. Remount it with a `key` when the product changes.
- Simple lookup tables (name + slug + extra fields) use `Components/CatalogTablePage.jsx`. See `Admin/Categories.jsx` and `Admin/Brands.jsx`.
- Toasts: `useAlert().showAlert(message)`.
