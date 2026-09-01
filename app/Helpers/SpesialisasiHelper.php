<?php

namespace App\Helpers;

use App\Models\Spesialisasi;

class SpesialisasiHelper
{
    public static function generateUniqueKodeObtId(): string
    {
        $prefix = 'SPL-';
        do {
            $randomString = $prefix.mt_rand(1000, 9999);
        } while (Spesialisasi::where('kode_speisalisasi', $randomString)->exists()); // kondisi membuat kode terus tergenerate ketika kode sudah ada

        return $randomString;
    }
}
