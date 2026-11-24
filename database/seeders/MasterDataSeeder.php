<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class MasterDataSeeder extends Seeder
{
    /**
     * Run the database seeds for Master Data.
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            RoleSeeder::class,
            PegawaiSeeder::class,
            PegawaiAdminUserSeeder::class,
            SpesialisasiSeeder::class,
            DokterSeeder::class,
            PasienSeeder::class,
            RuangRawatInapSeeder::class,
            RuangTindakanSeeder::class,
            ObatSeeder::class,
        ]);
    }
}
