<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class PendaftaranRawatInapSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $data = [
            ['pasien_id' => 2, 'ruang_rawat_inap_id' => 1, 'dokter_pj_id' => 1, 'tgl_masuk' => '2026-08-05 10:30:00', 'tgl_keluar' => null, 'status' => 'Dirawat', 'created_at' => '2026-01-01 00:00:00', 'updated_at' => '2026-01-01 00:00:00'],
        ];

        for ($i = 2; $i <= 20; $i++) {
            $tglMasuk = $faker->dateTimeBetween('-1 month', 'now');
            $status = $faker->randomElement(['Dirawat', 'Selesai', 'Pulang', 'Rujuk']);
            $tglKeluar = $status === 'Dirawat' ? null : $faker->dateTimeBetween($tglMasuk, 'now')->format('Y-m-d H:i:s');
            $data[] = [
                'pasien_id' => $faker->numberBetween(1, 100),
                'ruang_rawat_inap_id' => $faker->numberBetween(1, 190), // Based on RuangRawatInap
                'dokter_pj_id' => $faker->numberBetween(1, 15),
                'tgl_masuk' => $tglMasuk->format('Y-m-d H:i:s'),
                'tgl_keluar' => $tglKeluar,
                'status' => $status,
                'created_at' => '2026-01-01 00:00:00',
                'updated_at' => '2026-01-01 00:00:00',
            ];
        }

        DB::table('pendaftaran_rawat_inap')->insert($data);
    }
}
