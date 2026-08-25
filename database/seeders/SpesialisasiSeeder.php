<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SpesialisasiSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();
        $spesialisasi = [
            ['nama_spesialisasi' => 'Penyakit Dalam', 'gelar' => 'Sp.PD', 'created_at' => $now, 'updated_at' => $now],
            ['nama_spesialisasi' => 'Anak', 'gelar' => 'Sp.A', 'created_at' => $now, 'updated_at' => $now],
            ['nama_spesialisasi' => 'Bedah Umum', 'gelar' => 'Sp.B', 'created_at' => $now, 'updated_at' => $now],
            ['nama_spesialisasi' => 'Kandungan', 'gelar' => 'Sp.OG', 'created_at' => $now, 'updated_at' => $now],
            ['nama_spesialisasi' => 'Saraf', 'gelar' => 'Sp.S', 'created_at' => $now, 'updated_at' => $now],
        ];

        DB::table('spesialisasi')->insert($spesialisasi);
    }
}
