<?php

use Carbon\CarbonImmutable;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Dev data for the dashboard sales chart: ~2 years of orders numbered DEMO-xxxxxx in the real
// `orders` table, so the chart and KPI cards go through the same endpoint as real sales.
Artisan::command('sales:demo {--clear : Only remove the demo orders} {--force : Allow on production (demo servers only)}', function () {
    // Production needs --force on purpose: this deletes and rewrites every DEMO-xxxxxx order
    if (app()->isProduction() && ! $this->option('force')) {
        $this->error('sales:demo di production butuh --force (hanya untuk server demo).');

        return 1;
    }

    $deleted = DB::table('orders')->where('order_number', 'like', 'DEMO-%')->delete();
    Cache::forever('sales-summary:v', microtime(true)); // drop cached summaries
    if ($this->option('clear')) {
        $this->info("$deleted demo order dihapus.");

        return 0;
    }

    mt_srand(42); // same data on every run
    $appTz = config('app.timezone');
    $now = CarbonImmutable::now('Asia/Jakarta');
    $start = $now->subYears(2)->startOfDay();
    $rows = [];
    for ($day = $start; $day <= $now; $day = $day->addDay()) {
        $growth = 1 + $start->diffInDays($day) / 730; // roughly doubles over the two years
        $count = (int) (mt_rand(3, 9) * $growth * ($day->isWeekend() ? 1.4 : 1));
        for ($i = 0; $i < $count; $i++) {
            $at = $day->addMinutes(mt_rand(8 * 60, 23 * 60 - 1));
            if ($at > $now) {
                continue;
            }
            $subtotal = mt_rand(10, 150) * 10000; // Rp 100.000 - 1.500.000, whole rupiah like the product prices
            $shipping = mt_rand(0, 1) ? 15000 : 0;
            $r = mt_rand(1, 100);
            [$status, $payment] = match (true) {
                $r <= 70 => ['completed', 'paid'],
                $r <= 82 => ['shipped', 'paid'],
                $r <= 90 => ['processing', 'paid'],
                $r <= 95 => ['pending', 'unpaid'],
                default => ['cancelled', 'unpaid'],
            };
            $created = $at->setTimezone($appTz)->format('Y-m-d H:i:s');
            $rows[] = [
                'order_number' => sprintf('DEMO-%06d', count($rows) + 1),
                'source' => mt_rand(1, 4) === 1 ? 'pos' : 'online',
                'subtotal' => $subtotal,
                'shipping_cost' => $shipping,
                'grand_total' => $subtotal + $shipping,
                'payment_method' => ['transfer', 'ewallet', 'card', 'cash'][mt_rand(0, 3)],
                'payment_status' => $payment,
                'paid_at' => $payment === 'paid' ? $created : null,
                'status' => $status,
                'created_at' => $created,
                'updated_at' => $created,
            ];
        }
    }

    foreach (array_chunk($rows, 1000) as $chunk) {
        DB::table('orders')->insert($chunk);
    }
    $this->info(count($rows)." demo order dibuat ({$start->toDateString()} s/d {$now->toDateString()}), $deleted lama dihapus.");
})->purpose('Isi tabel orders dengan data demo untuk chart dashboard (--clear untuk menghapus)');
