<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('product_price_histories')) {
            return;
        }

        Schema::create('product_price_histories', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('product_id')->nullable();
            $table->string('product_name')->comment('Snapshot nama produk');
            $table->enum('field', ['price', 'original_price', 'cost_price']);
            $table->decimal('old_value', 12, 2)->nullable();
            $table->decimal('new_value', 12, 2)->nullable();
            $table->enum('source', ['edit', 'restock'])->comment('edit = Manajemen Barang, restock = harga beli dari restock');
            $table->string('reference_type', 50)->nullable();
            $table->unsignedBigInteger('reference_id')->nullable();
            $table->string('reference_number', 50)->nullable();
            $table->unsignedBigInteger('staff_id')->nullable();
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->index(['product_id', 'created_at'], 'product_price_histories_product_created_index');
            $table->foreign('product_id', 'product_price_histories_product_id_foreign')->references('id')->on('products')->nullOnDelete();
            $table->foreign('staff_id', 'product_price_histories_staff_id_foreign')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_price_histories');
    }
};
