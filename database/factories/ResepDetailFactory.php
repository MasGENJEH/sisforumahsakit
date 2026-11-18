<?php

namespace Database\Factories;

use App\Models\ResepDetail;
use App\Models\ResepObat;
use App\Models\Obat;
use Illuminate\Database\Eloquent\Factories\Factory;

class ResepDetailFactory extends Factory
{
    protected $model = ResepDetail::class;

    public function definition(): array
    {
        return [
            'resep_id'    => ResepObat::factory(),
            'obat_id'     => Obat::factory(),
            'jumlah'      => fake()->numberBetween(1, 30),
            'aturan_pakai'=> fake()->randomElement(['1x1', '2x1', '3x1', '1x2', '2x2']),
        ];
    }
}
