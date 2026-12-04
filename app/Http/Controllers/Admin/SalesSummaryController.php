<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Sales\SalesSummary;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * GET /api/admin/sales/summary?from=YYYY-MM-DD&to=YYYY-MM-DD&granularity=day&metric=revenue&compare=previous|weekday
 * `from` may be left out for "Semua waktu": it then starts at the first sale and an unfitting granularity is replaced.
 */
class SalesSummaryController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        abort_if($request->user()->role === 'customer', 403);

        $v = $request->validate([
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['required', 'date_format:Y-m-d'],
            'granularity' => ['nullable', Rule::in(SalesSummary::GRANULARITIES)],
            'metric' => ['required', Rule::in(SalesSummary::METRICS)],
            'compare' => ['nullable', Rule::in(['previous', 'weekday'])],
        ]);

        $tz = SalesSummary::TZ;
        $now = CarbonImmutable::now($tz);
        $to = CarbonImmutable::createFromFormat('!Y-m-d', $v['to'], $tz);
        $minFrom = $to->subYears(SalesSummary::MAX_YEARS)->addDay();
        $allTime = empty($v['from']);
        $from = $allTime
            ? max(min(SalesSummary::firstSaleDay() ?? $to, $to), $minFrom)
            : CarbonImmutable::createFromFormat('!Y-m-d', $v['from'], $tz);

        if ($to > $now->startOfDay()) {
            throw ValidationException::withMessages(['to' => 'Tanggal akhir tidak boleh di masa depan.']);
        }
        if ($from > $to) {
            throw ValidationException::withMessages(['from' => 'Tanggal awal harus sebelum tanggal akhir.']);
        }
        if ($from < $minFrom) {
            throw ValidationException::withMessages(['from' => 'Rentang maksimal '.SalesSummary::MAX_YEARS.' tahun.']);
        }

        $allowed = SalesSummary::allowed($from, $to);
        $g = $v['granularity'] ?? null;
        if ($g === null || ($allTime && ! in_array($g, $allowed, true))) {
            $g = SalesSummary::defaultGranularity($from, $to);
        } elseif (! in_array($g, $allowed, true)) {
            throw ValidationException::withMessages(['granularity' => 'Granularitas untuk rentang ini: '.implode(', ', $allowed).'.']);
        }

        $compare = $v['compare'] ?? null; // 'weekday' lines up days of the week (daily/hourly charts)
        // `sales:demo` bumps the version so fresh demo data shows up immediately
        $key = 'sales-summary:'.Cache::get('sales-summary:v', 0).':'.implode('|', [$from->toDateString(), $to->toDateString(), $g, $v['metric'], $compare ?? '-']);

        return response()->json(Cache::remember($key, 60, fn () => SalesSummary::build($from, $to, $g, $v['metric'], $compare, $now)));
    }
}
