<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Generated from database/lunar_vape_demo.sql. Skips itself when the table exists (databases imported from SQL).
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('orders')) {
            return;
        }

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 50)->comment('Nomor order unik, misal: ORD-2026-X9T2');
            $table->unsignedBigInteger('user_id')->nullable()->comment('Customer yang memesan (NULL untuk POS guest)');
            $table->unsignedBigInteger('staff_id')->nullable()->comment('Staff/Kasir yang memproses (untuk POS)');
            $table->enum('source', ['online', 'pos'])->default('online');
            $table->string('customer_name')->nullable()->comment('Nama pembeli (POS tanpa akun) / snapshot nama penerima');
            $table->string('staff_name')->nullable()->comment('Snapshot nama kasir untuk struk');
            $table->string('shipping_name')->nullable();
            $table->string('shipping_phone', 30)->nullable();
            $table->text('shipping_address')->nullable();
            $table->decimal('subtotal', 12, 2)->default(0);
            $table->decimal('shipping_cost', 12, 2)->default(0);
            $table->decimal('tax_amount', 12, 2)->default(0)->comment('PPN 11% untuk POS, atau sesuai kebijakan');
            $table->decimal('discount_amount', 12, 2)->default(0);
            $table->decimal('grand_total', 12, 2)->default(0);
            $table->unsignedBigInteger('coupon_id')->nullable();
            $table->string('coupon_code', 50)->nullable()->comment('Snapshot kode kupon saat dipakai');
            $table->enum('payment_method', ['transfer', 'ewallet', 'cod', 'cash', 'card'])->default('transfer');
            $table->enum('payment_status', ['unpaid', 'paid', 'refunded'])->default('unpaid');
            $table->timestamp('paid_at')->nullable();
            $table->decimal('paid_amount', 12, 2)->nullable()->comment('Uang yang diterima (POS tunai bisa lebih dari grand_total)');
            $table->decimal('change_amount', 12, 2)->default(0)->comment('Kembalian');
            $table->string('payment_reference', 100)->nullable()->comment('No. referensi kartu / transfer / e-wallet');
            $table->enum('status', ['pending', 'processing', 'shipped', 'completed', 'cancelled'])->default('pending');
            $table->text('notes')->nullable()->comment('Catatan tambahan dari pembeli');
            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->unique('order_number', 'orders_order_number_unique');
            $table->index('status', 'orders_status_index');
            $table->index('payment_status', 'orders_payment_status_index');
            $table->index('source', 'orders_source_index');
            $table->index('created_at', 'orders_created_at_index');
            $table->foreign('coupon_id', 'orders_coupon_id_foreign')->references('id')->on('coupons')->nullOnDelete();
            $table->foreign('staff_id', 'orders_staff_id_foreign')->references('id')->on('users')->nullOnDelete();
            $table->foreign('user_id', 'orders_user_id_foreign')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
