<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('coupons')) {
            return;
        }

        Schema::create('coupons', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->comment('Kode kupon unik, misal: CYBER30');
            $table->string('description')->nullable();
            $table->enum('type', ['percentage', 'fixed'])->default('percentage');
            $table->decimal('value', 12, 2)->default(0)->comment('Nilai diskon (% atau nominal)');
            $table->decimal('min_purchase', 12, 2)->nullable()->comment('Minimum pembelian');
            $table->decimal('max_discount', 12, 2)->nullable()->comment('Batas maksimum potongan (untuk type percentage)');
            $table->integer('usage_limit')->nullable()->comment('Berapa kali bisa dipakai total');
            $table->integer('used_count')->default(0);
            $table->dateTime('valid_from')->nullable();
            $table->dateTime('valid_until')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->unique('code', 'coupons_code_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('coupons');
    }
};
