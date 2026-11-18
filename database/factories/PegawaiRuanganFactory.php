<?php

namespace Database\Factories;

use App\Models\PegawaiRuangan;
use App\Models\Pegawai;
use App\Models\RuangRawatInap;
use Illuminate\Database\Eloquent\Factories\Factory;

class PegawaiRuanganFactory extends Factory
{
    protected $model = PegawaiRuangan::class;

    public function definition(): array
    {
        return [
            'pegawai_id'          => Pegawai::factory(),
            'ruang_rawat_inap_id' => RuangRawatInap::factory(),
            'shift'               => fake()->randomElement(['Pagi', 'Siang', 'Malam']),
            'tanggal_tugas'       => fake()->dateTimeBetween('-1 month', '+1 month')->format('Y-m-d'),
        ];
    }
}
