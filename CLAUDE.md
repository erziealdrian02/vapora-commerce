# Lunar Vape (repo: vapora-commerce)

E-commerce vape store. Laravel 13 + Inertia 2 + React (JSX) + Tailwind v3, MySQL via Laragon.
The store was renamed from Vaporix to **Lunar Vape**. Old names remain in emails (`@vaporix.com`), seed accounts (`*@vaporix.test`), the SQL file name and localStorage keys. Keep those unless someone decides otherwise.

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
- Not mocked yet (still hardcoded in the page): Orders, POS, WebSettings, Dashboard revenue chart and order list. The dashboard "Low Stock Items" card is live from the mock (`stock < 10`).
- Login/auth uses the real MySQL `users` table. The mock `users` table is separate and has no passwords.

**Moving to the real backend later:** add Laravel models/controllers/routes for each table, then replace the bodies of `db.all/insert/update/remove` with API calls. Pages should not need changes.

## Database (MySQL, Laragon)

- DB `vapor_dev`, credentials in `.env`. The mysql client is at `C:\laragon\bin\mysql\mysql-8.0.30-winx64\bin\mysql.exe`.
- The schema lives in `database/vaporix_schema.sql` (30 tables + seed). Only `users`, `cache` and `jobs` have Laravel migrations. **Never run `migrate:fresh`**: it drops the 27 tables that exist only in the SQL file.
- The SQL file's user rows have placeholder password hashes. Run `php artisan db:seed` after importing.

## Design rules (storefront and shared tokens)

Tokens are in `tailwind.config.js`. Use the token names, not hex values.

| Token | Use |
|---|---|
| `dark` `deep` `surface` `raised` `border` | ink neutrals from the logo's night backdrop |
| `primary` (cyan `#4FD8EB`) + `text-on-primary` | actions: main button, active link, selection. **Never `text-white` on `bg-primary`** |
| `accent` (magenta `#E255C4`) | **discounts only**: sale price, "30% off" |
| `text-primary` / `text-secondary` / `text-muted` | the only three text colors |

- No glow, gradients, colored shadows, blurred blobs, `animate-pulse`, `transition-all` or `hover:scale`. The only neon is the logo (`public/img/logo.png`, rendered by `Components/BrandMark.jsx`, which falls back to a crescent if the file is missing).
- Type: Inter at weights 400/500 (600 at most), JetBrains Mono (`font-mono`) for specs, SKUs and codes. Sentence case. No uppercase tracked labels.
- Signature details: mono spec readout (`1000mAh · 2ml · 0.8Ω`), cyan corner brackets on the hero spec panel, ルナーベイプ in small muted text.
- Copy: storefront in English, admin in Indonesian. No exclamation marks, no hype, no claims we can't back up. Confirmed claims: same-day dispatch before 2 PM, 100% authentic, 50K+ vapers, 4.9 rating. "24/7 support" is **not** true.
- The admin pages have not had the design pass yet (they still use `font-bold`, uppercase headers and `rounded-3xl`). Match their existing style when editing them, or do a proper pass.

## Code conventions

- Admin dialogs: `Components/AdminDialog.jsx` (`AdminDialog`, `ConfirmDelete`, `RowActions`, `inputClass`). Don't use `Components/Modal.jsx` in admin; it is the white Breeze modal used by Profile.
- Simple lookup tables (name + slug + extra fields) use `Components/CatalogTablePage.jsx`. See `Admin/Categories.jsx` and `Admin/Brands.jsx`.
- Toasts: `useAlert().showAlert(message)`.
