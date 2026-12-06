<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('about_sections')) {
            return;
        }

        Schema::create('about_sections', function (Blueprint $table) {
            $table->id();
            $table->string('title')->comment('Judul, misal: Sejarah Perusahaan');
            $table->string('subtitle')->nullable()->comment('Sub-judul, misal: Bagaimana Kami Dibangun');
            $table->longText('content')->nullable()->comment('Isi narasi teks lengkap (mendukung HTML)');
            $table->string('image')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('about_sections');
    }
};
