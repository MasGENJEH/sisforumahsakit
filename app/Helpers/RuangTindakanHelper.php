<?php

namespace App\Helpers;

use App\Models\RuangTindakan;

class RuangTindakanHelper
{
    public static function generateUniqueKodeRuangId(): string
    {
        // Menentukan prefix berdasarkan kelas
        $prefix = 'RT-';

        do {
            // Generate kode random
            $randomString = $prefix.mt_rand(1000, 9999);
        } while (RuangTindakan::where('kode_ruang', $randomString)->exists());

        return $randomString;
    }
}
