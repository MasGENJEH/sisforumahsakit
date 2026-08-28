<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class PasienTindakanSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $data = [];

        for ($i = 1; $i <= 20; $i++) {
            $data[] = [
                'antrian_dokter_id' => $faker->numberBetween(1, 20),
                'ruang_tindakan_id' => $faker->numberBetween(1, 20),
                'dokter_id' => $faker->numberBetween(1, 15),
                'catatan_tindakan' => $faker->sentence(),
                'waktu_tindakan' => $faker->dateTimeBetween('-1 month', 'now')->format('Y-m-d H:i:s'),
                'created_at' => '2026-01-01 00:00:00',
                'updated_at' => '2026-01-01 00:00:00',
            ];
        }

        DB::table('pasien_tindakan')->insert($data);
    }
}
