<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('product_attribute_values')) {
            return;
        }

        Schema::create('product_attribute_values', function (Blueprint $table) {
            $table->unsignedBigInteger('product_id');
            $table->unsignedBigInteger('attribute_id');
            $table->decimal('value_number', 12, 3)->nullable()->comment('range; bool disimpan 1/0');
            $table->string('value_text', 100)->nullable()->comment('enum');
            $table->primary(['product_id', 'attribute_id']);
            $table->index(['attribute_id', 'value_number', 'product_id'], 'pav_attribute_number_index');
            $table->index(['attribute_id', 'value_text', 'product_id'], 'pav_attribute_text_index');
            $table->foreign('attribute_id', 'pav_attribute_id_foreign')->references('id')->on('attributes')->cascadeOnDelete();
            $table->foreign('product_id', 'pav_product_id_foreign')->references('id')->on('products')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_attribute_values');
    }
};
