<?php

namespace Database\Factories;

use App\Models\PendaftaranRawatInap;
use App\Models\Dokter;
use App\Models\Pasien;
use App\Models\RuangRawatInap;
use Illuminate\Database\Eloquent\Factories\Factory;

class PendaftaranRawatInapFactory extends Factory
{
    protected $model = PendaftaranRawatInap::class;

    public function definition(): array
    {
        $masuk = fake()->dateTimeBetween('-1 month', 'now');
        return [
            'pasien_id'           => Pasien::factory(),
            'ruang_rawat_inap_id' => RuangRawatInap::factory(),
            'dokter_pj_id'        => Dokter::factory(),
            'tgl_masuk'           => $masuk->format('Y-m-d'),
            'tgl_keluar'          => fake()->optional()->dateTimeBetween($masuk, '+1 month')?->format('Y-m-d'),
            'status'              => fake()->randomElement(['Aktif', 'Keluar']),
        ];
    }
}
