<?php

namespace App\Helpers;

use App\Models\AntrianApotek;
use App\Models\AntrianDokter;
use Carbon\Carbon;

class AntrianHelper
{
    public static function generateUniqueAntrianDokId(): string
    {
        $prefix = 'POLI-';

        // Ambil data antrian terakhir KHUSUS HARI INI
        $lastAntrian = AntrianDokter::whereDate('created_at', Carbon::today())
                                    ->latest('id')
                                    ->first();

        if (!$lastAntrian) {
            // Jika belum ada antrian di hari ini, mulai kembali dari 1
            $nextNumber = 1;
        } else {
            // Ambil angka dari nomor antrian terakhir hari ini
            $lastNumber = (int) str_replace($prefix, '', $lastAntrian->no_antrian);

            // Tambahkan 1 untuk nomor antrian selanjutnya
            $nextNumber = $lastNumber + 1;
        }

        // Format angka menjadi 4 digit (contoh: 1 menjadi 0001)
        $formattedNumber = sprintf('%04d', $nextNumber);

        return $prefix.$formattedNumber;
    }

    public static function generateUniqueAntrianAptId(): string
    {
        $prefix = 'APTK-';

        // Ambil data antrian terakhir KHUSUS HARI INI
        $lastAntrian = AntrianApotek::whereDate('created_at', Carbon::today())
                                    ->latest('id')
                                    ->first();

        if (!$lastAntrian) {
            // Jika belum ada antrian di hari ini, mulai kembali dari 1
            $nextNumber = 1;
        } else {
            // Ambil angka dari nomor antrian terakhir hari ini
            $lastNumber = (int) str_replace($prefix, '', $lastAntrian->no_antrian_apotek);

            // Tambahkan 1 untuk nomor antrian selanjutnya
            $nextNumber = $lastNumber + 1;
        }

        // Format angka menjadi 4 digit (contoh: 1 menjadi 0001)
        $formattedNumber = sprintf('%04d', $nextNumber);

        return $prefix.$formattedNumber;
    }
}
