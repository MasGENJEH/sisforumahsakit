<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class AntrianApotekSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        \Illuminate\Support\Facades\DB::table('antrian_apotek')->insert([
            ['no_antrian_apotek' => 'APO-008', 'resep_id' => 1, 'pasien_id' => 1, 'pegawai_id' => 2, 'status' => 'Diproses', 'waktu_mulai' => '2026-08-07 16:47:10', 'waktu_selesai' => null, 'created_at' => '2026-01-01 00:00:00', 'updated_at' => '2026-01-01 00:00:00'],
        ]);
    }
}
