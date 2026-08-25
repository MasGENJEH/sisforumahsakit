<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            PegawaiSeeder::class,
            SpesialisasiSeeder::class,
            DokterSeeder::class,
            PasienSeeder::class,
            RuangRawatInapSeeder::class,
            RuangTindakanSeeder::class,
            ObatSeeder::class,
            AntrianDokterSeeder::class,
            ResepObatSeeder::class,
            AntrianApotekSeeder::class,
            PendaftaranRawatInapSeeder::class,
        ]);
    }
}
