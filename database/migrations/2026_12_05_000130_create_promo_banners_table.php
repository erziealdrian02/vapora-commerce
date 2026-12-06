<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('promo_banners')) {
            return;
        }

        Schema::create('promo_banners', function (Blueprint $table) {
            $table->id();
            $table->string('title')->comment('Judul promo, misal: 30% OFF Box Mods');
            $table->text('description')->nullable();
            $table->string('coupon_code', 50)->nullable()->comment('Kode kupon yang diperlihatkan, misal: CYBER30');
            $table->string('image')->nullable()->comment('Gambar produk promo');
            $table->string('button_text', 100)->nullable()->default('Shop Sale');
            $table->string('button_url')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('promo_banners');
    }
};
