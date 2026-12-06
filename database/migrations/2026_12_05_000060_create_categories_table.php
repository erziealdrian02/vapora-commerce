<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('categories')) {
            return;
        }

        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug');
            $table->text('description')->nullable();
            $table->string('image')->nullable();
            $table->unsignedBigInteger('parent_id')->nullable()->comment('NULL = grup utama (Devices, Atomizers, ...). Dua tingkat saja.');
            $table->integer('sort_order')->default(0);
            $table->string('icon', 50)->nullable()->comment('Kunci ikon di halaman Kategori toko');
            $table->json('legacy_slugs')->nullable()->comment('Slug lama yang diarahkan ke kategori ini, misal ["aio-system"]');
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->unique('slug', 'categories_slug_unique');
            $table->index(['parent_id', 'sort_order'], 'categories_parent_sort_index');
            $table->foreign('parent_id', 'categories_parent_id_foreign')->references('id')->on('categories')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};
