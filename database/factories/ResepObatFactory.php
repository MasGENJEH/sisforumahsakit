<?php

namespace Database\Factories;

use App\Models\ResepObat;
use App\Models\AntrianDokter;
use Illuminate\Database\Eloquent\Factories\Factory;

class ResepObatFactory extends Factory
{
    protected $model = ResepObat::class;

    public function definition(): array
    {
        return [
            'antrian_dokter_id' => AntrianDokter::factory(),
            'catatan_dokter'    => fake()->optional()->sentence(),
        ];
    }
}
