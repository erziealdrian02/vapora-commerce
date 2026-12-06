<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('category_attributes')) {
            return;
        }

        Schema::create('category_attributes', function (Blueprint $table) {
            $table->unsignedBigInteger('category_id');
            $table->unsignedBigInteger('attribute_id');
            $table->integer('sort_order')->default(0);
            $table->primary(['category_id', 'attribute_id']);
            $table->foreign('attribute_id', 'category_attributes_attribute_id_foreign')->references('id')->on('attributes')->cascadeOnDelete();
            $table->foreign('category_id', 'category_attributes_category_id_foreign')->references('id')->on('categories')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('category_attributes');
    }
};
