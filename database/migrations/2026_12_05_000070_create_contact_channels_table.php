<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('contact_channels')) {
            return;
        }

        Schema::create('contact_channels', function (Blueprint $table) {
            $table->id();
            $table->enum('type', ['email', 'phone', 'instagram', 'facebook', 'link'])->default('link');
            $table->string('value')->comment('Misal: support@vaporix.com, +62 812-xxxx');
            $table->string('label', 100)->nullable()->comment('Label kustom (opsional)');
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contact_channels');
    }
};
