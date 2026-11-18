<?php

namespace Database\Factories;

use App\Models\AntrianDokter;
use App\Models\Dokter;
use App\Models\Pasien;
use Illuminate\Database\Eloquent\Factories\Factory;

class AntrianDokterFactory extends Factory
{
    protected $model = AntrianDokter::class;

    public function definition(): array
    {
        return [
            'no_antrian'        => 'ANT-' . fake()->unique()->numerify('######'),
            'pasien_id'         => Pasien::factory(),
            'dokter_id'         => Dokter::factory(),
            'tanggal_kunjungan' => fake()->dateTimeBetween('-1 month', '+1 month')->format('Y-m-d'),
            'keluhan'           => fake()->sentence(8),
            'diagnosa'          => fake()->optional()->sentence(5),
            'status'            => fake()->randomElement(['Menunggu', 'Diproses', 'Selesai']),
        ];
    }
}
