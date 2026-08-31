<?php

namespace App\Helpers;

use App\Models\RuangTindakan;

class RuangTindakanHelper
{
    public static function generateUniqueKodeRuangId(string $kelas): string
    {
        // Menentukan prefix berdasarkan kelas
        $prefixes = [
            'VIP' => 'VIP-',
            'VVIP' => 'VVIP-',
            'Kelas 1' => 'KLS1-',
            'Kelas 2' => 'KLS2-',
            'Kelas 3' => 'KLS3-',
        ];

        // Ambil prefix, jika kelas tidak ada di array, gunakan default 'RNG-'
        $prefix = $prefixes[$kelas] ?? 'RNG-';

        do {
            // Generate kode random
            $randomString = $prefix.mt_rand(1000, 9999);
        } while (RuangTindakan::where('kode_ruang', $randomString)->exists());

        return $randomString;
    }
}
