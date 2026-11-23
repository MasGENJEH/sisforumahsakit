<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class TransaksionalDataSeeder extends Seeder
{
    /**
     * Run the database seeds for Transactional & Pivot Data.
     */
    public function run(): void
    {
        $this->call([
            PegawaiRuanganSeeder::class,
            AntrianDokterSeeder::class,
            PasienTindakanSeeder::class,
            ResepObatSeeder::class,
            ResepDetailSeeder::class,
            AntrianApotekSeeder::class,
            PendaftaranRawatInapSeeder::class,
        ]);
    }
}
