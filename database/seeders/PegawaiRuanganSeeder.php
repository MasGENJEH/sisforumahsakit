<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class PegawaiRuanganSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $data = [];

        for ($i = 1; $i <= 20; $i++) {
            $data[] = [
                'pegawai_id' => $faker->numberBetween(1, 50),
                'ruang_rawat_inap_id' => $faker->numberBetween(1, 190),
                'shift' => $faker->randomElement(['Pagi', 'Siang', 'Malam']),
                'tanggal_tugas' => $faker->dateTimeBetween('-1 month', '+1 month')->format('Y-m-d'),
                'created_at' => '2026-01-01 00:00:00',
                'updated_at' => '2026-01-01 00:00:00',
            ];
        }

        DB::table('pegawai_ruangan')->insert($data);
    }
}
