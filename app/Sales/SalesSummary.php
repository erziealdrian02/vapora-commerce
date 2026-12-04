<?php

namespace App\Sales;

use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

/**
 * Revenue / order-count / AOV per time bucket, grouped in MySQL.
 *
 * Dates (from, to) are calendar days in Asia/Jakarta, both inclusive.
 * The rules here are mirrored in resources/js/sales.js (allowed granularities, default, presets).
 */
class SalesSummary
{
    public const TZ = 'Asia/Jakarta';

    public const MAX_POINTS = 120;

    public const MAX_YEARS = 5;

    public const GRANULARITIES = ['hour', 'day', 'week', 'month', 'year'];

    public const METRICS = ['revenue', 'orders', 'aov'];

    private const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

    private const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    /**
     * An order counts as a sale when it is paid and not cancelled, or completed
     * (COD is paid on delivery and may never be marked paid). Refunded orders never count.
     */
    public static function counted(Builder $q): Builder
    {
        return $q->where('status', '!=', 'cancelled')
            ->where('payment_status', '!=', 'refunded')
            ->where(fn ($q) => $q->where('payment_status', 'paid')->orWhere('status', 'completed'));
    }

    public static function days(CarbonImmutable $from, CarbonImmutable $to): int
    {
        return (int) round($from->diffInDays($to)) + 1;
    }

    /** Granularities that make sense for the range and stay within MAX_POINTS. */
    public static function allowed(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $days = self::days($from, $to);
        $base = match (true) {
            $days <= 2 => ['hour', 'day'],
            $days <= 31 => ['day', 'week'],
            $days <= 366 => ['day', 'week', 'month'],
            default => ['week', 'month', 'year'],
        };

        return array_values(array_filter($base, fn ($g) => self::points($from, $to, $g) <= self::MAX_POINTS));
    }

    /** Coarsest allowed granularity that still gives 7+ points, else the finest allowed. */
    public static function defaultGranularity(CarbonImmutable $from, CarbonImmutable $to): string
    {
        $allowed = self::allowed($from, $to);
        foreach (array_reverse($allowed) as $g) {
            if (self::points($from, $to, $g) >= 7) {
                return $g;
            }
        }

        return $allowed[0];
    }

    public static function points(CarbonImmutable $from, CarbonImmutable $to, string $g): int
    {
        return match ($g) {
            'hour' => self::days($from, $to) * 24,
            'day' => self::days($from, $to),
            'week' => intdiv(self::days(self::floor($from, 'week'), $to) + 6, 7),
            'month' => ($to->year - $from->year) * 12 + $to->month - $from->month + 1,
            'year' => $to->year - $from->year + 1,
        };
    }

    public static function floor(CarbonImmutable $t, string $g): CarbonImmutable
    {
        return match ($g) {
            'hour' => $t->startOfHour(),
            'day' => $t->startOfDay(),
            'week' => $t->startOfDay()->subDays($t->dayOfWeekIso - 1), // weeks start on Monday
            'month' => $t->startOfMonth(),
            'year' => $t->startOfYear(),
        };
    }

    public static function next(CarbonImmutable $t, string $g): CarbonImmutable
    {
        return match ($g) {
            'hour' => $t->addHour(),
            'day' => $t->addDay(),
            'week' => $t->addWeek(),
            'month' => $t->addMonthNoOverflow(),
            'year' => $t->addYear(),
        };
    }

    /** Start of every bucket from `from` to `to`, empty ones included. */
    public static function starts(CarbonImmutable $from, CarbonImmutable $to, string $g): array
    {
        $out = [];
        $end = $to->addDay();
        for ($t = self::floor($from, $g); $t < $end; $t = self::next($t, $g)) {
            $out[] = $t;
        }

        return $out;
    }

    public static function label(CarbonImmutable $t, string $g): string
    {
        return match ($g) {
            'hour' => $t->format('H:00'),
            'day' => self::DAYS[$t->dayOfWeek].' '.$t->day.' '.self::MONTHS[$t->month - 1],
            'week' => 'Mg '.$t->isoWeek,
            'month' => self::MONTHS[$t->month - 1].' '.$t->year,
            'year' => (string) $t->year,
        };
    }

    /**
     * The range to compare against. Ranges that start on the 1st shift by whole months
     * ("Bulan ini" vs the same days last month, "Tahun ini" vs the same span last year);
     * anything else compares with the same number of days right before it.
     * 'weekday' (used for daily/hourly charts) shifts back by the smallest multiple of 7 days
     * that clears the range, so Friday lines up with Friday.
     */
    public static function previousRange(CarbonImmutable $from, CarbonImmutable $to, string $mode = 'previous'): array
    {
        if ($mode === 'weekday') {
            $shift = (int) ceil(self::days($from, $to) / 7) * 7;

            return [$from->subDays($shift), $to->subDays($shift)];
        }
        if ($from->day !== 1) {
            $pTo = $from->subDay();

            return [$pTo->subDays(self::days($from, $to) - 1), $pTo];
        }

        $months = $from->month === 1
            ? ($to->year - $from->year + 1) * 12
            : ($to->year - $from->year) * 12 + $to->month - $from->month + 1;
        $pTo = $to->subMonthsNoOverflow($months);
        if ($to->isLastOfMonth()) {
            $pTo = $pTo->endOfMonth()->startOfDay();
        }

        return [$from->subMonthsNoOverflow($months), $pTo];
    }

    /** $compare: null (none), 'previous' or 'weekday' (see previousRange). */
    public static function build(CarbonImmutable $from, CarbonImmutable $to, string $g, string $metric, ?string $compare, CarbonImmutable $now): array
    {
        // Data never goes past now, and the comparison gets the same elapsed time,
        // so a running period is compared like for like.
        $cut = min($to->addDay(), $now);
        [$buckets, $sum] = self::series($from, $to, $cut, $g, $metric, $now);

        $out = [
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'granularity' => $g,
            'metric' => $metric,
            'allowed' => self::allowed($from, $to),
            'buckets' => $buckets,
            'total' => self::value($sum, $metric),
            'totalOrders' => $sum['orders'],
        ];

        if ($compare) {
            [$pFrom, $pTo] = self::previousRange($from, $to, $compare);
            $pCut = min($pTo->addDay(), $pFrom->add($from->diff($cut)));
            [$pBuckets, $pSum] = self::series($pFrom, $pTo, $pCut, $g, $metric, $now);
            $out['compareMode'] = $compare;
            $out['compareFrom'] = $pFrom->toDateString();
            $out['compareTo'] = $pTo->toDateString();
            // Set when the comparison stops early to match a running period ("s/d 14:30")
            $out['compareUntil'] = $pCut < $pTo->addDay() ? $pCut->toIso8601String() : null;
            $out['compare'] = array_map(fn ($b) => array_diff_key($b, ['isPartial' => 1, 'ma7' => 1]), $pBuckets);
            $out['compareTotal'] = self::value($pSum, $metric);
            $out['changePct'] = $out['compareTotal'] > 0
                ? round(($out['total'] - $out['compareTotal']) / $out['compareTotal'], 4)
                : null;
        }

        return $out;
    }

    /** Earliest day with a counted sale, or null when there are none. */
    public static function firstSaleDay(): ?CarbonImmutable
    {
        $first = self::counted(DB::table('orders'))->min('created_at');

        return $first ? CarbonImmutable::parse($first, config('app.timezone'))->setTimezone(self::TZ)->startOfDay() : null;
    }

    private static function series(CarbonImmutable $from, CarbonImmutable $to, CarbonImmutable $cut, string $g, string $metric, CarbonImmutable $now): array
    {
        // Daily series also get a trailing 7-day average, which needs the 6 days before `from`
        $rows = self::aggregate($g === 'day' ? $from->subDays(6) : $from, $cut, $g);
        $zero = ['revenue' => 0.0, 'orders' => 0];
        $sum = $zero;
        $buckets = [];
        foreach (self::starts($from, $to, $g) as $s) {
            if ($s > $now) {
                break; // future buckets (later hours of today) would read as zero sales
            }
            $row = $rows[$s->format('Y-m-d H:i:s')] ?? $zero;
            $sum['revenue'] += $row['revenue'];
            $sum['orders'] += $row['orders'];
            $bucket = [
                'start' => $s->toIso8601String(),
                'label' => self::label($s, $g),
                'value' => self::value($row, $metric),
                'isPartial' => $s <= $now && self::next($s, $g) > $now,
            ];
            if ($g === 'day') {
                $win = $zero;
                for ($d = $s->subDays(6); $d <= $s; $d = $d->addDay()) {
                    $r = $rows[$d->format('Y-m-d H:i:s')] ?? $zero;
                    $win['revenue'] += $r['revenue'];
                    $win['orders'] += $r['orders'];
                }
                // Mean per day for revenue and order count; AOV over the whole window (sum / sum), not a mean of ratios
                $bucket['ma7'] = match ($metric) {
                    'revenue' => round($win['revenue'] / 7, 2),
                    'orders' => round($win['orders'] / 7, 2),
                    'aov' => self::value($win, 'aov'),
                };
            }
            $buckets[] = $bucket;
        }

        return [$buckets, $sum];
    }

    /** One GROUP BY query: bucket key (Jakarta wall time) => revenue + order count. */
    private static function aggregate(CarbonImmutable $from, CarbonImmutable $endExclusive, string $g): array
    {
        $appTz = config('app.timezone');
        // created_at holds app-timezone wall time (what Laravel writes). Jakarta has no DST,
        // so a fixed offset works without MySQL's time zone tables.
        $t = sprintf("CONVERT_TZ(created_at, '%s', '+07:00')", CarbonImmutable::now($appTz)->format('P'));
        $key = match ($g) {
            'hour' => "DATE_FORMAT($t, '%Y-%m-%d %H:00:00')",
            'day' => "DATE_FORMAT($t, '%Y-%m-%d 00:00:00')",
            'week' => "DATE_FORMAT(DATE_SUB(DATE($t), INTERVAL WEEKDAY($t) DAY), '%Y-%m-%d 00:00:00')",
            'month' => "DATE_FORMAT($t, '%Y-%m-01 00:00:00')",
            'year' => "DATE_FORMAT($t, '%Y-01-01 00:00:00')",
        };

        return self::counted(DB::table('orders'))
            ->selectRaw("$key AS k, SUM(grand_total) AS revenue, COUNT(*) AS orders")
            ->where('created_at', '>=', $from->setTimezone($appTz)->format('Y-m-d H:i:s'))
            ->where('created_at', '<', $endExclusive->setTimezone($appTz)->format('Y-m-d H:i:s'))
            ->groupBy('k')
            ->get()
            ->mapWithKeys(fn ($r) => [$r->k => ['revenue' => (float) $r->revenue, 'orders' => (int) $r->orders]])
            ->all();
    }

    private static function value(array $row, string $metric): float|int
    {
        return match ($metric) {
            'revenue' => round($row['revenue'], 2),
            'orders' => $row['orders'],
            'aov' => $row['orders'] ? round($row['revenue'] / $row['orders'], 2) : 0,
        };
    }
}
