<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class ResepDetailSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $data = [];

        for ($i = 1; $i <= 20; $i++) {
            $data[] = [
                'resep_id' => $faker->numberBetween(1, 20),
                'obat_id' => $faker->numberBetween(1, 50),
                'jumlah' => $faker->numberBetween(1, 5),
                'aturan_pakai' => $faker->randomElement(['3 x 1 Sesudah Makan', '2 x 1 Sebelum Makan', '1 x 1 Sebelum Tidur']),
                'created_at' => '2026-01-01 00:00:00',
                'updated_at' => '2026-01-01 00:00:00',
            ];
        }

        DB::table('resep_detail')->insert($data);
    }
}
