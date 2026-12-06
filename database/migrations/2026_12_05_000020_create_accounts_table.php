<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('accounts')) {
            return;
        }

        Schema::create('accounts', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->enum('type', ['cash', 'bank', 'ewallet'])->default('bank');
            $table->string('account_number', 50)->nullable();
            $table->decimal('opening_balance', 14, 2)->default(0)->comment('Saldo sebelum transaksi pertama');
            $table->json('payment_methods')->nullable()->comment('Contoh: ["card","transfer"]');
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->text('note')->nullable();
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->unique('name', 'accounts_name_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('accounts');
    }
};
