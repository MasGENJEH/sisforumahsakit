<?php

namespace Database\Factories;

use App\Models\PasienTindakan;
use App\Models\AntrianDokter;
use App\Models\Dokter;
use App\Models\RuangTindakan;
use Illuminate\Database\Eloquent\Factories\Factory;

class PasienTindakanFactory extends Factory
{
    protected $model = PasienTindakan::class;

    public function definition(): array
    {
        return [
            'antrian_dokter_id' => AntrianDokter::factory(),
            'ruang_tindakan_id' => RuangTindakan::factory(),
            'dokter_id'         => Dokter::factory(),
            'catatan_tindakan'  => fake()->paragraph(),
            'waktu_tindakan'    => fake()->dateTime(),
        ];
    }
}
