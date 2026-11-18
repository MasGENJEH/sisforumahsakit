<?php

namespace Database\Factories;

use App\Models\Dokter;
use App\Models\Spesialisasi;
use Illuminate\Database\Eloquent\Factories\Factory;

class DokterFactory extends Factory
{
    protected $model = Dokter::class;

    public function definition(): array
    {
        return [
            'spesialisasi_id' => Spesialisasi::factory(),
            'sip'             => 'SIP/' . fake()->unique()->numerify('###/###/####'),
            'nama'            => 'Dr. ' . fake()->name(),
            'no_hp'           => '08' . fake()->numerify('##########'),
            'jadwal_praktik'  => fake()->randomElements(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], 3),
        ];
    }
}
