<?php

namespace Database\Seeders;

use App\Models\PendaftaranRawatInap;
use Illuminate\Database\Seeder;

class PendaftaranRawatInapSeeder extends Seeder
{
    public function run(): void
    {
        PendaftaranRawatInap::factory()
            ->afterCreating(function ($pendaftaran) {
                $pendaftaran->ruangRawatInap->increment('terisi');
            })
            ->count(20)
            ->create();
    }
}
