<?php

namespace Database\Factories;

use App\Models\RuangTindakan;
use Illuminate\Database\Eloquent\Factories\Factory;

class RuangTindakanFactory extends Factory
{
    protected $model = RuangTindakan::class;

    public function definition(): array
    {
        return [
            'kode_ruang'     => 'RTD-' . fake()->unique()->numerify('###'),
            'nama_ruangan'   => 'Ruang Tindakan ' . fake()->randomElement(['A', 'B', 'C', 'D']),
            'jenis_tindakan' => fake()->randomElement(['Operasi Minor', 'Operasi Mayor', 'Perawatan Luka', 'Fisioterapi']),
            'status'         => fake()->randomElement(['Tersedia', 'Digunakan', 'Maintenance']),
        ];
    }
}
