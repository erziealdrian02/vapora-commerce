<?php

namespace Tests\Unit;

use App\Sales\SalesSummary as S;
use Carbon\CarbonImmutable;
use PHPUnit\Framework\TestCase;

class SalesSummaryTest extends TestCase
{
    private function d(string $date): CarbonImmutable
    {
        return CarbonImmutable::createFromFormat('!Y-m-d', $date, S::TZ);
    }

    public function test_allowed_granularities_follow_range_length_and_point_cap(): void
    {
        $this->assertSame(['hour', 'day'], S::allowed($this->d('2026-12-04'), $this->d('2026-12-04')));
        $this->assertSame(['day', 'week'], S::allowed($this->d('2026-11-05'), $this->d('2026-12-04')));
        // 6 months daily = 183 points > 120, so daily drops out
        $this->assertSame(['week', 'month'], S::allowed($this->d('2026-06-05'), $this->d('2026-12-04')));
        // 5 years weekly = 261 points > 120
        $this->assertSame(['month', 'year'], S::allowed($this->d('2021-12-05'), $this->d('2026-12-04')));
    }

    public function test_default_granularity(): void
    {
        $this->assertSame('hour', S::defaultGranularity($this->d('2026-12-04'), $this->d('2026-12-04')));
        $this->assertSame('day', S::defaultGranularity($this->d('2026-11-28'), $this->d('2026-12-04')));
        $this->assertSame('day', S::defaultGranularity($this->d('2026-12-01'), $this->d('2026-12-04')));
        $this->assertSame('month', S::defaultGranularity($this->d('2026-01-01'), $this->d('2026-12-04')));
    }

    public function test_buckets_include_empty_periods_and_weeks_start_on_monday(): void
    {
        $weeks = S::starts($this->d('2026-11-05'), $this->d('2026-12-04'), 'week');
        $this->assertSame('2026-11-02', $weeks[0]->toDateString()); // Monday before Thu 5 Nov
        $this->assertCount(5, $weeks);
        $this->assertSame(5, S::points($this->d('2026-11-05'), $this->d('2026-12-04'), 'week'));
        $this->assertCount(24, S::starts($this->d('2026-12-04'), $this->d('2026-12-04'), 'hour'));
        $this->assertSame('Mg 45', S::label($weeks[0], 'week'));
        $this->assertSame('Jum 4 Des', S::label($this->d('2026-12-04'), 'day'));
        $this->assertSame('Agu 2026', S::label($this->d('2026-08-01'), 'month'));
    }

    public function test_previous_range(): void
    {
        $prev = fn ($f, $t) => array_map(fn ($d) => $d->toDateString(), S::previousRange($this->d($f), $this->d($t)));

        $this->assertSame(['2026-10-06', '2026-11-04'], $prev('2026-11-05', '2026-12-04')); // 30 days before
        $this->assertSame(['2026-11-01', '2026-11-04'], $prev('2026-12-01', '2026-12-04')); // month to date
        $this->assertSame(['2026-10-01', '2026-10-31'], $prev('2026-11-01', '2026-11-30')); // last month
        $this->assertSame(['2025-01-01', '2025-12-04'], $prev('2026-01-01', '2026-12-04')); // YTD
        $this->assertSame(['2024-01-01', '2024-12-31'], $prev('2025-01-01', '2025-12-31')); // last year
        $this->assertSame(['2026-12-03', '2026-12-03'], $prev('2026-12-04', '2026-12-04')); // today vs yesterday
    }

    public function test_weekday_range_shifts_by_whole_weeks(): void
    {
        $prev = fn ($f, $t) => array_map(fn ($d) => $d->toDateString(), S::previousRange($this->d($f), $this->d($t), 'weekday'));

        $this->assertSame(['2026-10-01', '2026-10-30'], $prev('2026-11-05', '2026-12-04')); // 30 days -> 35 back
        $this->assertSame(['2026-11-27', '2026-11-27'], $prev('2026-12-04', '2026-12-04')); // Friday vs last Friday
        $this->assertSame(['2026-11-21', '2026-11-27'], $prev('2026-11-28', '2026-12-04')); // exactly 7 days
        [$a, $b] = S::previousRange($this->d('2026-11-05'), $this->d('2026-12-04'), 'weekday');
        $this->assertSame($this->d('2026-11-05')->dayOfWeek, $a->dayOfWeek);
        $this->assertSame($this->d('2026-12-04')->dayOfWeek, $b->dayOfWeek);
    }
}
