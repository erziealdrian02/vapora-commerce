<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('stock_receipt_items')) {
            return;
        }

        Schema::create('stock_receipt_items', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('stock_receipt_id');
            $table->unsignedBigInteger('product_id')->nullable();
            $table->string('product_name')->comment('Snapshot nama produk');
            $table->string('sku', 50)->nullable()->comment('Snapshot SKU');
            $table->unsignedInteger('quantity');
            $table->integer('stock_before');
            $table->integer('stock_after');
            $table->decimal('unit_cost', 12, 2)->nullable()->comment('Harga beli per unit (opsional)');
            $table->decimal('cost_before', 12, 2)->nullable()->comment('Harga beli terakhir sebelum restock ini, untuk melihat kenaikan');
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->foreign('product_id', 'stock_receipt_items_product_id_foreign')->references('id')->on('products')->nullOnDelete();
            $table->foreign('stock_receipt_id', 'stock_receipt_items_stock_receipt_id_foreign')->references('id')->on('stock_receipts')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_receipt_items');
    }
};
