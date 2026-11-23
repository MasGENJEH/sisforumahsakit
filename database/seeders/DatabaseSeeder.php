<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Data Master (User, Pegawai, Dokter, Pasien, Obat, Ruangan, dsb)
        $this->call(MasterDataSeeder::class);

        // 2. Data Transaksional & Relasi Operasional (Antrian, Resep, Tindakan, Rawat Inap, dsb)
        $this->call(TransaksionalDataSeeder::class);
    }
}
