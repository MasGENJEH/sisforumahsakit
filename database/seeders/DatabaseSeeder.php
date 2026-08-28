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
            UserSeeder::class,
            RoleSeeder::class,
            PegawaiSeeder::class,
            SpesialisasiSeeder::class,
            DokterSeeder::class,
            PasienSeeder::class,
            RuangRawatInapSeeder::class,
            PegawaiRuanganSeeder::class,
            RuangTindakanSeeder::class,
            ObatSeeder::class,
            AntrianDokterSeeder::class,
            PasienTindakanSeeder::class,
            ResepObatSeeder::class,
            ResepDetailSeeder::class,
            AntrianApotekSeeder::class,
            PendaftaranRawatInapSeeder::class,
        ]);
    }
}
