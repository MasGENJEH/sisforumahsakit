<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Faker\Factory as Faker;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DokterSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $data = [];
        $spesialisasiIds = DB::table('spesialisasi')->pluck('id')->toArray();
        if (empty($spesialisasiIds)) {
            $spesialisasiIds = [1, 2, 3, 4, 5];
        }

        $startDate = Carbon::create(2020, 1, 1, 8, 0, 0); // Mulai dari 01 Jan 2026, 08:00:00
        for ($i = 1; $i <= 15; $i++) {
            $data[] = [
                'sip' => 'SIP-'.$faker->unique()->numerify('#####'),
                'nama' => 'dr. '.$faker->name,
                'spesialisasi_id' => $faker->randomElement($spesialisasiIds),
                'no_hp' => substr($faker->phoneNumber, 0, 15),
                'jadwal_praktik' => json_encode(['Senin' => '08:00-12:00', 'Rabu' => '13:00-16:00']),
                'created_at' => $startDate->format('Y-m-d H:i:s'),
                'updated_at' => $startDate->format('Y-m-d H:i:s'),
            ];
            $startDate->addHours(1);
        }
        DB::table('dokter')->insert($data);
    }
}
