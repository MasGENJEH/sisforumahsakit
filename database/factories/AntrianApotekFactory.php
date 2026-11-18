<?php

namespace Database\Factories;

use App\Models\AntrianApotek;
use App\Models\Pasien;
use App\Models\ResepObat;
use Illuminate\Database\Eloquent\Factories\Factory;

class AntrianApotekFactory extends Factory
{
    protected $model = AntrianApotek::class;

    public function definition(): array
    {
        return [
            'no_antrian_apotek' => 'APTK-' . fake()->unique()->numerify('######'),
            'resep_id'          => ResepObat::factory(),
            'pasien_id'         => Pasien::factory(),
            'pegawai_id'        => null,
            'status'            => fake()->randomElement(['Menunggu Racik', 'Diproses', 'Siap Diambil', 'Selesai']),
            'waktu_mulai'       => fake()->optional()->dateTime(),
            'waktu_selesai'     => fake()->optional()->dateTime(),
        ];
    }
}
