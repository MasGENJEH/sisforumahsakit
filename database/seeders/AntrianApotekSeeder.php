<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class AntrianApotekSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $data = [
            ['no_antrian_apotek' => 'APO-001', 'resep_id' => 1, 'pasien_id' => 1, 'pegawai_id' => 2, 'status' => 'Diproses', 'waktu_mulai' => '2026-08-07 16:47:10', 'waktu_selesai' => null, 'created_at' => '2026-01-01 00:00:00', 'updated_at' => '2026-01-01 00:00:00'],
        ];

        for ($i = 2; $i <= 20; $i++) {
            $waktuMulai = $faker->dateTimeBetween('-1 month', 'now');
            $status = $faker->randomElement(['Menunggu Racik', 'Diproses', 'Siap Diambil', 'Selesai']);
            $waktuSelesai = $status === 'Selesai' ? $faker->dateTimeBetween($waktuMulai, 'now')->format('Y-m-d H:i:s') : null;
            $data[] = [
                'no_antrian_apotek' => 'APO-' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'resep_id' => $i,
                'pasien_id' => $faker->numberBetween(1, 100),
                'pegawai_id' => $faker->numberBetween(1, 50),
                'status' => $status,
                'waktu_mulai' => $waktuMulai->format('Y-m-d H:i:s'),
                'waktu_selesai' => $waktuSelesai,
                'created_at' => '2026-01-01 00:00:00',
                'updated_at' => '2026-01-01 00:00:00',
            ];
        }

        DB::table('antrian_apotek')->insert($data);
    }
}
