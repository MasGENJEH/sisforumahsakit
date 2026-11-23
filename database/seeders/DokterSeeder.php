<?php

namespace Database\Seeders;

use App\Models\Dokter;
use App\Models\Spesialisasi;
use Illuminate\Database\Seeder;

class DokterSeeder extends Seeder
{
    public function run(): void
    {
        // Pastikan spesialisasi tersedia sebelum membuat dokter
        if (Spesialisasi::count() === 0) {
            $this->call(SpesialisasiSeeder::class);
        }

        $spesialisasiIds = Spesialisasi::pluck('id')->toArray();

        if (empty($spesialisasiIds)) {
            throw new \Exception('Tidak ada spesialisasi. Jalankan SpesialisasiSeeder terlebih dahulu.');
        }

        // DokterFactory akan otomatis assign user_id secara unik (1:1)
        Dokter::factory()->count(50)->create([
            'spesialisasi_id' => function () use ($spesialisasiIds) {
                return $spesialisasiIds[array_rand($spesialisasiIds)];
            },
        ]);
    }
}
