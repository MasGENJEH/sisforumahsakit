<?php

namespace App\Helpers;

use App\Models\Obat;

class ObatHelper
{
    public static function generateUniqueKodeObtId(): string
    {
        $prefix = 'OBT-';
        do {
            $randomString = $prefix.mt_rand(1000, 9999);
        } while (Obat::where('kode_obat', $randomString)->exists()); // kondisi membuat kode terus tergenerate ketika kode sudah ada

        return $randomString;
    }
}
