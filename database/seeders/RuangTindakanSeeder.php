<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RuangTindakanSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('ruang_tindakan')->insert([
            ['kode_ruang' => 'RT-UK', 'nama_ruangan' => 'Ruang Uji Kardiologi / EKG', 'jenis_tindakan' => 'Pemeriksaan EKG & Echocardiography', 'status' => 'Tersedia', 'created_at' => '2026-01-01 00:00:00', 'updated_at' => '2026-01-01 00:00:00'],
            ['kode_ruang' => 'RT-TB', 'nama_ruangan' => 'Ruang Tindakan Bedah Minor', 'jenis_tindakan' => 'Buka Jahitan & Bedah Kecil', 'status' => 'Tersedia', 'created_at' => '2026-01-01 00:00:00', 'updated_at' => '2026-01-01 00:00:00'],
            ['kode_ruang' => 'RT-NEB', 'nama_ruangan' => 'Ruang Terapi Inhalasi / Nebulizer', 'jenis_tindakan' => 'Terapi Uap Pernapasan', 'status' => 'Tersedia', 'created_at' => '2026-01-01 00:00:00', 'updated_at' => '2026-01-01 00:00:00'],
        ]);
    }
}
