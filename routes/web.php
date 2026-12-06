<?php

use App\Http\Controllers\Admin\SalesSummaryController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('VapeStore/Index');
})->name('home');

// /shop, /shop/{group}, /shop/{group}/{sub}. Filters and sort ride in the query string.
// The page resolves the slugs (and redirects old ones) against the category data.
Route::get('/shop/{group?}/{sub?}', function (?string $group = null, ?string $sub = null) {
    return Inertia::render('VapeStore/Shop', ['group' => $group, 'sub' => $sub]);
})->where(['group' => '[a-z0-9-]+', 'sub' => '[a-z0-9-]+'])->name('shop');

Route::get('/categories', function () {
    return Inertia::render('VapeStore/Categories');
})->name('categories');

Route::get('/product/{id}', function ($id) {
    return Inertia::render('VapeStore/Product', ['productId' => $id]);
})->name('product');

Route::get('/cart', function () {
    return Inertia::render('VapeStore/Cart');
})->name('cart');

Route::get('/checkout', function () {
    return Inertia::render('VapeStore/Checkout');
})->name('checkout');

Route::get('/success', function () {
    return Inertia::render('VapeStore/Success');
})->name('success');

Route::get('/about', function () {
    return Inertia::render('VapeStore/About');
})->name('about');

Route::get('/contact', function () {
    return Inertia::render('VapeStore/Contact');
})->name('contact');

Route::get('/user/profile', function () {
    return Inertia::render('VapeStore/Profile');
})->name('user.profile');

// Admin Routes
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Admin/Dashboard');
    })->name('dashboard');

    Route::get('/api/admin/sales/summary', SalesSummaryController::class)->name('admin.sales.summary');

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('/orders', function () { return Inertia::render('Admin/Orders'); })->name('orders');
        Route::get('/pos', function () { return Inertia::render('Admin/POS'); })->name('pos');
        Route::get('/settings', function () { return Inertia::render('Admin/WebSettings'); })->name('settings');
        Route::get('/products', function () { return Inertia::render('Admin/Products'); })->name('products');
        Route::get('/categories', function () { return Inertia::render('Admin/Categories'); })->name('categories');
        Route::get('/brands', function () { return Inertia::render('Admin/Brands'); })->name('brands');
        Route::get('/restock', function () { return Inertia::render('Admin/Restock'); })->name('restock');
        Route::get('/restock/history', function () { return Inertia::render('Admin/RestockHistory'); })->name('restock.history');
        Route::get('/ledger', function () { return Inertia::render('Admin/Ledger'); })->name('ledger');
        Route::get('/users', function () { return Inertia::render('Admin/Users'); })->name('users');
    });
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
