<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('products')) {
            return;
        }

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('sku', 50)->nullable()->comment('Kode unik produk, misal PRD-001');
            $table->string('name');
            $table->string('slug');
            $table->unsignedBigInteger('category_id')->nullable();
            $table->unsignedBigInteger('brand_id')->nullable();
            $table->text('description')->nullable();
            $table->decimal('price', 12, 2)->default(0);
            $table->decimal('original_price', 12, 2)->nullable()->comment('Harga sebelum diskon (coret)');
            $table->decimal('cost_price', 12, 2)->nullable()->comment('Harga beli terakhir dari restock (opsional)');
            $table->integer('stock')->default(0);
            $table->string('badge', 50)->nullable()->comment('Label badge: Best Seller, New, Hot, Sale, Popular');
            $table->decimal('rating', 2, 1)->default(0)->comment('Rating rata-rata 0.0 - 5.0');
            $table->integer('total_reviews')->default(0);
            $table->string('image')->nullable()->comment('Gambar utama produk');
            $table->enum('status', ['active', 'low_stock', 'out_of_stock', 'draft'])->default('active');
            $table->decimal('weight', 8, 2)->nullable()->comment('Berat dalam gram, untuk kalkulasi ongkir');
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->unique('slug', 'products_slug_unique');
            $table->unique('sku', 'products_sku_unique');
            $table->index('status', 'products_status_index');
            $table->index(['status', 'category_id', 'price'], 'products_status_category_price_index');
            $table->foreign('brand_id', 'products_brand_id_foreign')->references('id')->on('brands')->nullOnDelete();
            $table->foreign('category_id', 'products_category_id_foreign')->references('id')->on('categories')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
