<?php

namespace Database\Factories;

use App\Models\Pegawai;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Pegawai>
 */
class PegawaiFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'nip' => fake()->unique()->numerify('19##########'),
            'nama' => fake()->name(),
            'jabatan' => fake()->randomElement(['Admin', 'Resepsionis', 'Apoteker', 'Perawat']),
            'no_hp' => fake()->phoneNumber(),
            'email' => fake()->unique()->safeEmail(),
            'password' => static::$password ??= Hash::make('password'),
        ];
    }

    /**
     * Indicate that the model is an admin.
     */
    public function admin(): static
    {
        return $this->state(fn (array $attributes) => [
            'jabatan' => 'Admin',
        ]);
    }

    /**
     * Indicate that the model is a dokter.
     */
    public function dokter(): static
    {
        return $this->state(fn (array $attributes) => [
            'jabatan' => 'Dokter',
        ]);
    }

    /**
     * Indicate that the model is an apoteker.
     */
    public function apoteker(): static
    {
        return $this->state(fn (array $attributes) => [
            'jabatan' => 'Apoteker',
        ]);
    }
}