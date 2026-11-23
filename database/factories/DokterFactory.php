<?php

namespace Database\Factories;

use App\Models\Dokter;
use App\Models\Spesialisasi;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class DokterFactory extends Factory
{
    protected $model = Dokter::class;

    /**
     * Counter untuk assign user_id secara unik (1:1) ke setiap dokter.
     */
    protected static ?int $dokterUserIndex = null;

    public function definition(): array
    {
        // Inisialisasi counter saat pertama kali dipanggil
        if (self::$dokterUserIndex === null) {
            self::$dokterUserIndex = 0;
        }

        $dokterUserIds = User::where('email', 'like', 'dokter%@sisforumahsakit.com')->pluck('id')->toArray();

        return [
            'user_id'       => $dokterUserIds[self::$dokterUserIndex++] ?? null,
            'spesialisasi_id' => Spesialisasi::factory(),
            'sip'           => 'SIP/' . fake()->unique()->numerify('###/###/####'),
            'nama'          => 'Dr. ' . fake()->name(),
            'no_hp'         => '08' . fake()->numerify('##########'),
            'jadwal_praktik'=> fake()->randomElements(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], 3),
        ];
    }
}
