<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('stock_receipts')) {
            return;
        }

        Schema::create('stock_receipts', function (Blueprint $table) {
            $table->id();
            $table->string('receipt_number', 50);
            $table->date('received_at')->comment('Tanggal barang masuk');
            $table->unsignedBigInteger('staff_id')->nullable()->comment('Petugas yang mencatat');
            $table->text('note')->nullable()->comment('Supplier, no. surat jalan, dll');
            $table->unsignedInteger('total_quantity')->default(0);
            $table->decimal('total_cost', 14, 2)->nullable()->comment('Total harga beli; NULL jika tidak ada harga beli yang diisi');
            $table->unsignedBigInteger('paid_account_id')->nullable()->comment('Rekening yang membayar; NULL = tidak dicatat di buku besar');
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->unique('receipt_number', 'stock_receipts_receipt_number_unique');
            $table->index('received_at', 'stock_receipts_received_at_index');
            $table->foreign('paid_account_id', 'stock_receipts_paid_account_id_foreign')->references('id')->on('accounts')->nullOnDelete();
            $table->foreign('staff_id', 'stock_receipts_staff_id_foreign')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_receipts');
    }
};
