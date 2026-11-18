<?php

namespace Database\Factories;

use App\Models\RuangRawatInap;
use Illuminate\Database\Eloquent\Factories\Factory;

class RuangRawatInapFactory extends Factory
{
    protected $model = RuangRawatInap::class;

    public function definition(): array
    {
        $kelas = fake()->randomElement(['VIP', 'Kelas I', 'Kelas II', 'Kelas III']);
        return [
            'kode_ruang'     => 'RRI-' . fake()->unique()->numerify('###'),
            'nama_ruangan'   => 'Ruang ' . fake()->lastName(),
            'kelas'          => $kelas,
            'kapasitas'      => fake()->numberBetween(2, 10),
            'terisi'         => 0,
            'tarif_per_hari' => fake()->numberBetween(100000, 2000000),
        ];
    }
}
