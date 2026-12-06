<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('web_settings')) {
            return;
        }

        Schema::create('web_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key', 100)->comment('Misal: web_name, logo_path, maps_embed, show_search_icon, dll');
            $table->longText('value')->nullable();
            $table->string('group', 50)->default('general')->comment('general, navbar, seo');
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->unique('key', 'web_settings_key_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('web_settings');
    }
};
