<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class RuangTindakanSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $data = [
            ['kode_ruang' => 'RT-UK', 'nama_ruangan' => 'Ruang Uji Kardiologi / EKG', 'jenis_tindakan' => 'Pemeriksaan EKG & Echocardiography', 'status' => 'Tersedia', 'created_at' => '2026-01-01 00:00:00', 'updated_at' => '2026-01-01 00:00:00'],
            ['kode_ruang' => 'RT-TB', 'nama_ruangan' => 'Ruang Tindakan Bedah Minor', 'jenis_tindakan' => 'Buka Jahitan & Bedah Kecil', 'status' => 'Tersedia', 'created_at' => '2026-01-01 00:00:00', 'updated_at' => '2026-01-01 00:00:00'],
            ['kode_ruang' => 'RT-NEB', 'nama_ruangan' => 'Ruang Terapi Inhalasi / Nebulizer', 'jenis_tindakan' => 'Terapi Uap Pernapasan', 'status' => 'Tersedia', 'created_at' => '2026-01-01 00:00:00', 'updated_at' => '2026-01-01 00:00:00'],
        ];

        for ($i = 4; $i <= 20; $i++) {
            $data[] = [
                'kode_ruang' => 'RT-' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'nama_ruangan' => 'Ruang Tindakan ' . $i,
                'jenis_tindakan' => 'Tindakan ' . $faker->word,
                'status' => $faker->randomElement(['Tersedia', 'Digunakan', 'Pemeliharaan']),
                'created_at' => '2026-01-01 00:00:00',
                'updated_at' => '2026-01-01 00:00:00',
            ];
        }

        DB::table('ruang_tindakan')->insert($data);
    }
}
