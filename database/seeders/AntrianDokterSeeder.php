<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class AntrianDokterSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $total = 1000;
        $chunkSize = 200;
        
        $keluhanList = [
            'Demam tinggi sejak 2 hari',
            'Sakit kepala sebelah',
            'Batuk berdahak dan pilek',
            'Nyeri perut bagian bawah',
            'Mual dan muntah',
            'Nyeri pada sendi',
            'Luka ringan akibat jatuh',
            'Kontrol jahitan pasca operasi',
            'Sakit gigi',
            'Gatal-gatal pada kulit',
            'Nyeri punggung',
            'Susah buang air besar',
            'Sering buang air kecil',
            'Kelelahan ekstrem',
            'Sulit tidur'
        ];

        $diagnosaList = [
            'ISPA',
            'Migrain',
            'Maag',
            'Dispepsia',
            'Dermatitis',
            'Myalgia',
            'Hipertensi',
            'Faringitis',
            'Gastroenteritis',
            null,
            null
        ];

        for ($i = 0; $i < $total; $i += $chunkSize) {
            $data = [];
            for ($j = 1; $j <= $chunkSize; $j++) {
                $nomor = $i + $j;
                $data[] = [
                    'no_antrian' => 'POLI-' . str_pad($nomor, 4, '0', STR_PAD_LEFT),
                    'pasien_id' => $faker->numberBetween(1, 1000),
                    'dokter_id' => $faker->numberBetween(1, 15),
                    'tanggal_kunjungan' => $faker->dateTimeBetween('-1 month', 'now')->format('Y-m-d'),
                    'keluhan' => $faker->randomElement($keluhanList),
                    'diagnosa' => $faker->randomElement($diagnosaList),
                    'status' => $faker->randomElement(['Menunggu', 'Dipanggil', 'Selesai', 'Batal']),
                ];
            }
            foreach ($data as &$row) {
                $row['created_at'] = '2026-01-01 00:00:00';
                $row['updated_at'] = '2026-01-01 00:00:00';
            }
            DB::table('antrian_dokter')->insert($data);
        }
    }
}
