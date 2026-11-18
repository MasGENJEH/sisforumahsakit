<?php

namespace Database\Factories;

use App\Models\Spesialisasi;
use Illuminate\Database\Eloquent\Factories\Factory;

class SpesialisasiFactory extends Factory
{
    protected $model = Spesialisasi::class;

    public function definition(): array
    {
        $spesialisasiList = [
            ['nama' => 'Umum', 'gelar' => 'dr.'],
            ['nama' => 'Jantung', 'gelar' => 'Sp.JP'],
            ['nama' => 'Anak', 'gelar' => 'Sp.A'],
            ['nama' => 'Kandungan', 'gelar' => 'Sp.OG'],
            ['nama' => 'Bedah', 'gelar' => 'Sp.B'],
            ['nama' => 'Penyakit Dalam', 'gelar' => 'Sp.PD'],
            ['nama' => 'Saraf', 'gelar' => 'Sp.S'],
            ['nama' => 'Ortopedi', 'gelar' => 'Sp.OT'],
        ];
        $item = fake()->randomElement($spesialisasiList);
        return [
            'kode_spesialisasi' => 'SP-' . fake()->unique()->numerify('###'),
            'nama_spesialisasi' => $item['nama'],
            'gelar'             => $item['gelar'],
        ];
    }
}
