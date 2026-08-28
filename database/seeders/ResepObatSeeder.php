<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class ResepObatSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $data = [
            ['antrian_dokter_id' => 1, 'catatan_dokter' => 'Diminum sesudah makan. Banyak minum air hangat.', 'created_at' => '2026-01-01 00:00:00', 'updated_at' => '2026-01-01 00:00:00'],
        ];

        for ($i = 2; $i <= 20; $i++) {
            $data[] = [
                'antrian_dokter_id' => $i,
                'catatan_dokter' => $faker->sentence(),
                'created_at' => '2026-01-01 00:00:00',
                'updated_at' => '2026-01-01 00:00:00',
            ];
        }

        DB::table('resep_obat')->insert($data);
    }
}
