<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RuangRawatInapSeeder extends Seeder
{
    public function run(): void
    {
        $data = [];
        $kelas = [
            'VVIP' => ['qty' => 10, 'tarif' => 2000000, 'kapasitas' => 1],
            'VIP' => ['qty' => 20, 'tarif' => 1000000, 'kapasitas' => 1],
            'Kelas 1' => ['qty' => 30, 'tarif' => 500000, 'kapasitas' => 2],
            'Kelas 2' => ['qty' => 50, 'tarif' => 250000, 'kapasitas' => 4],
            'Kelas 3' => ['qty' => 80, 'tarif' => 100000, 'kapasitas' => 6],
        ];

        foreach ($kelas as $k => $info) {
            for ($i = 1; $i <= $info['qty']; $i++) {
                $code = strtoupper(str_replace(' ', '', $k)) . '-' . str_pad($i, 3, '0', STR_PAD_LEFT);
                $data[] = [
                    'kode_ruang' => substr($code, 0, 10),
                    'nama_ruangan' => 'Ruang ' . $k . ' ' . $i,
                    'kelas' => $k,
                    'kapasitas' => $info['kapasitas'],
                    'terisi' => 0,
                    'tarif_per_hari' => $info['tarif'],
                ];
            }
        }

        foreach ($data as &$row) {
                $row['created_at'] = '2026-01-01 00:00:00';
                $row['updated_at'] = '2026-01-01 00:00:00';
            }
            DB::table('ruang_rawat_inap')->insert($data);
    }
}
