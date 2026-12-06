<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Indonesian names for the category groups (plus Battery and Cotton & Wire). Slugs stay, so URLs don't change.
 * Only renames rows that still carry the old name, so a name changed in the admin is left alone.
 */
return new class extends Migration
{
    private const RENAMES = [
        'devices' => ['Devices', 'Perangkat'],
        'atomizers' => ['Atomizers', 'Atomizer'],
        'liquids' => ['Liquids', 'Liquid'],
        'accessories' => ['Accessories', 'Aksesoris'],
        'battery' => ['Battery', 'Baterai'],
        'cotton-wire' => ['Cotton & Wire', 'Kapas & Kawat'],
    ];

    public function up(): void
    {
        foreach (self::RENAMES as $slug => [$old, $new]) {
            DB::table('categories')->where('slug', $slug)->where('name', $old)->update(['name' => $new]);
        }
    }

    public function down(): void
    {
        foreach (self::RENAMES as $slug => [$old, $new]) {
            DB::table('categories')->where('slug', $slug)->where('name', $new)->update(['name' => $old]);
        }
    }
};
