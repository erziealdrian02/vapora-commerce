<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('attributes')) {
            return;
        }

        Schema::create('attributes', function (Blueprint $table) {
            $table->id();
            $table->string('key', 50)->comment('Kunci di URL filter, misal battery_mah');
            $table->string('label', 100);
            $table->enum('type', ['range', 'enum', 'bool']);
            $table->string('unit', 20)->nullable();
            $table->json('options')->nullable()->comment('enum: [{"value","label"}]');
            $table->json('buckets')->nullable()->comment('range: [{"min","max","label"}], inklusif, tanpa celah');
            $table->integer('sort_order')->default(0);
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->unique('key', 'attributes_key_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attributes');
    }
};
