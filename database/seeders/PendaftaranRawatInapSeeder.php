<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PendaftaranRawatInapSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('pendaftaran_rawat_inap')->insert([
            ['pasien_id' => 2, 'ruang_rawat_inap_id' => 1, 'dokter_pj_id' => 1, 'tgl_masuk' => '2026-08-05 10:30:00', 'tgl_keluar' => null, 'status' => 'Dirawat', 'created_at' => '2026-01-01 00:00:00', 'updated_at' => '2026-01-01 00:00:00'],
        ]);
    }
}
