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
        $today = date('Y-m-d');
        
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

        // Buat antrian hari ini untuk dokter agar dashboard dokter langsung memiliki antrian aktif hari ini
        $dokterIds = \App\Models\Dokter::pluck('id')->toArray();
        if (empty($dokterIds)) {
            $dokterIds = range(1, 15);
        }

        $antrianHariIni = [];
        $antrianIndex = 1;
        foreach (array_slice($dokterIds, 0, 10) as $dId) {
            // Berikan 5-8 antrian untuk setiap dokter di hari ini
            $jumlahHariIni = rand(5, 8);
            for ($k = 1; $k <= $jumlahHariIni; $k++) {
                $status = ($k === 1) ? 'Dipanggil' : (($k === 2) ? 'Menunggu' : $faker->randomElement(['Menunggu', 'Menunggu', 'Diproses', 'Selesai']));
                $antrianHariIni[] = [
                    'no_antrian' => 'POLI-' . str_pad($antrianIndex++, 4, '0', STR_PAD_LEFT),
                    'pasien_id' => $faker->numberBetween(1, 100),
                    'dokter_id' => $dId,
                    'tanggal_kunjungan' => $today,
                    'keluhan' => $faker->randomElement($keluhanList),
                    'diagnosa' => ($status === 'Selesai' || $status === 'Diproses') ? $faker->randomElement(array_filter($diagnosaList)) : null,
                    'status' => $status,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }
        if (!empty($antrianHariIni)) {
            DB::table('antrian_dokter')->insert($antrianHariIni);
        }

        for ($i = 0; $i < $total; $i += $chunkSize) {
            $data = [];
            for ($j = 1; $j <= $chunkSize; $j++) {
                $nomor = $antrianIndex++;
                $data[] = [
                    'no_antrian' => 'POLI-' . str_pad($nomor, 4, '0', STR_PAD_LEFT),
                    'pasien_id' => $faker->numberBetween(1, 1000),
                    'dokter_id' => $faker->randomElement($dokterIds),
                    'tanggal_kunjungan' => $faker->dateTimeBetween('-1 month', '-1 day')->format('Y-m-d'),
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
