<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('hero_sliders')) {
            return;
        }

        Schema::create('hero_sliders', function (Blueprint $table) {
            $table->id();
            $table->string('title_line_1')->comment('Baris judul pertama (putih)');
            $table->string('title_line_2')->comment('Baris judul kedua (aksen warna)');
            $table->text('subtitle')->nullable()->comment('Deskripsi bawah slider');
            $table->string('image')->nullable()->comment('Gambar hero (PNG transparan)');
            $table->string('button_text', 100)->nullable();
            $table->string('button_url')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hero_sliders');
    }
};
