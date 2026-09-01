<?php

namespace App\Helpers;

use App\Models\Spesialisasi;

class SpesialisasiHelper
{
    public static function generateUniqueKodeSpesialisasi(): string
    {
        $prefix = 'SPL-';
        do {
            $randomString = $prefix.mt_rand(1000, 9999);
        } while (Spesialisasi::where('kode_spesialisasi', $randomString)->exists());

        return $randomString;
    }

    public static function generateUniqueKodeObtId(): string
    {
        return self::generateUniqueKodeSpesialisasi();
    }
}
