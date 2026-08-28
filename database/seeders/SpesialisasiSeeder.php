<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class SpesialisasiSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $now = Carbon::now();
        $spesialisasi = [
            ['nama_spesialisasi' => 'Penyakit Dalam', 'gelar' => 'Sp.PD', 'created_at' => $now, 'updated_at' => $now],
            ['nama_spesialisasi' => 'Anak', 'gelar' => 'Sp.A', 'created_at' => $now, 'updated_at' => $now],
            ['nama_spesialisasi' => 'Bedah Umum', 'gelar' => 'Sp.B', 'created_at' => $now, 'updated_at' => $now],
            ['nama_spesialisasi' => 'Kandungan', 'gelar' => 'Sp.OG', 'created_at' => $now, 'updated_at' => $now],
            ['nama_spesialisasi' => 'Saraf', 'gelar' => 'Sp.S', 'created_at' => $now, 'updated_at' => $now],
        ];

        for ($i = 6; $i <= 20; $i++) {
            $spesialisasi[] = [
                'nama_spesialisasi' => 'Spesialisasi ' . ucwords($faker->word),
                'gelar' => 'Sp.' . strtoupper($faker->lexify('??')),
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        DB::table('spesialisasi')->insert($spesialisasi);
    }
}
