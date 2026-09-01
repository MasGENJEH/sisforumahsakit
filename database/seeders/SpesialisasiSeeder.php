<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Faker\Factory as Faker;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SpesialisasiSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $now = Carbon::now();
        $spesialisasi = [
            ['kode_spesialisasi' => 'SPL-0001', 'nama_spesialisasi' => 'Penyakit Dalam', 'gelar' => 'Sp.PD', 'created_at' => $now, 'updated_at' => $now],
            ['kode_spesialisasi' => 'SPL-0002', 'nama_spesialisasi' => 'Anak', 'gelar' => 'Sp.A', 'created_at' => $now, 'updated_at' => $now],
            ['kode_spesialisasi' => 'SPL-0003', 'nama_spesialisasi' => 'Bedah Umum', 'gelar' => 'Sp.B', 'created_at' => $now, 'updated_at' => $now],
            ['kode_spesialisasi' => 'SPL-0004', 'nama_spesialisasi' => 'Kandungan', 'gelar' => 'Sp.OG', 'created_at' => $now, 'updated_at' => $now],
            ['kode_spesialisasi' => 'SPL-0005', 'nama_spesialisasi' => 'Saraf', 'gelar' => 'Sp.S', 'created_at' => $now, 'updated_at' => $now],
        ];

        for ($i = 6; $i <= 20; ++$i) {
            $kode = $faker->unique()->regexify('[0-9]{4}');
            $spesialisasi[] = [
                'kode_spesialisasi' => 'SPL-'.$kode,
                'nama_spesialisasi' => 'Spesialisasi '.ucwords($faker->word),
                'gelar' => 'Sp.'.strtoupper($faker->lexify('??')),
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        DB::table('spesialisasi')->insert($spesialisasi);
    }
}
