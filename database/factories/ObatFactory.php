<?php

namespace Database\Factories;

use App\Models\Obat;
use Illuminate\Database\Eloquent\Factories\Factory;

class ObatFactory extends Factory
{
    protected $model = Obat::class;

    public function definition(): array
    {
        $kategori = fake()->randomElement(['tablet', 'sirup', 'puyer', 'kapsul', 'kaplet', 'salep', 'injeksi', 'tetes', 'inhaler', 'supositoria', 'lainnya']);
        return [
            'kode_obat' => 'OBT-' . fake()->unique()->numerify('######'),
            'nama_obat' => fake()->word() . ' ' . fake()->randomElement(['500mg', '250mg', '100mg', '10mg', '20mg']),
            'kategori'  => $kategori,
            'stok'      => fake()->numberBetween(0, 500),
            'harga'     => fake()->numberBetween(1000, 500000),
        ];
    }
}
