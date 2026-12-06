<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('ledger_entries')) {
            return;
        }

        Schema::create('ledger_entries', function (Blueprint $table) {
            $table->id();
            $table->string('entry_number', 50);
            $table->date('entry_date');
            $table->unsignedBigInteger('account_id');
            $table->enum('direction', ['in', 'out']);
            $table->decimal('amount', 14, 2);
            $table->string('category', 50)->comment('Penjualan, Pembelian stok, Gaji, Transfer, ...');
            $table->string('description');
            $table->enum('reference_type', ['order', 'stock_receipt', 'transfer'])->nullable()->comment('NULL = dicatat manual');
            $table->unsignedBigInteger('reference_id')->nullable();
            $table->string('reference_number', 50)->nullable()->comment('Snapshot: ORD-..., RST-..., TRF-...');
            $table->unsignedBigInteger('staff_id')->nullable();
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->unique('entry_number', 'ledger_entries_entry_number_unique');
            $table->index(['account_id', 'entry_date'], 'ledger_entries_account_date_index');
            $table->index(['reference_type', 'reference_id'], 'ledger_entries_reference_index');
            $table->foreign('account_id', 'ledger_entries_account_id_foreign')->references('id')->on('accounts')->restrictOnDelete();
            $table->foreign('staff_id', 'ledger_entries_staff_id_foreign')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ledger_entries');
    }
};
