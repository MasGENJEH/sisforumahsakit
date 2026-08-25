<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Faker\Factory as Faker;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PasienSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $total = 1000;
        $chunkSize = 200;
        $startDate = Carbon::create(2020, 1, 1, 8, 0, 0); // Mulai dari 01 Jan 2026, 08:00:00

        for ($i = 0; $i < $total; $i += $chunkSize) {
            $data = [];
            for ($j = 1; $j <= $chunkSize; ++$j) {
                $nomor = $i + $j;
                $data[] = [
                    'no_rm' => 'RM-'.str_pad($nomor, 6, '0', STR_PAD_LEFT),
                    'nik' => $faker->unique()->numerify('################'),
                    'nama' => $faker->name,
                    'tanggal_lahir' => $faker->date('Y-m-d', '2010-01-01'),
                    'jenis_kelamin' => $faker->randomElement(['L', 'P']),
                    'alamat' => $faker->address,
                    'no_hp' => substr($faker->phoneNumber, 0, 15),
                    'created_at' => $startDate->format('Y-m-d H:i:s'),
                    'updated_at' => $startDate->format('Y-m-d H:i:s'),
                ];
                // Tambah 1 jam (atau ubah interval sesuai kebutuhan) untuk data berikutnya
                $startDate->addHours(1);
            }
            DB::table('pasien')->insert($data);
        }
    }
}
