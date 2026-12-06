<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('featured_sections')) {
            return;
        }

        Schema::create('featured_sections', function (Blueprint $table) {
            $table->id();
            $table->string('title')->comment('Judul etalase, misal: Featured Products');
            $table->string('subtitle')->nullable()->comment('Sub-judul, misal: Our Collection');
            $table->string('category_slug')->nullable()->default('all')->comment('Filter kategori (all = semua campur)');
            $table->integer('product_limit')->default(6)->comment('Batas jumlah produk ditampilkan');
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('featured_sections');
    }
};
