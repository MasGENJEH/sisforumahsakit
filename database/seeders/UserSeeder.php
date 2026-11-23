<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            'Admin',
            'Dokter',
            'Resepsionis',
            'Apoteker',
            'Perawat',
        ];

        $usersPerRole = 30;
        $dokterUsersPerRole = 100; // Cukup untuk semua dokter yang dibuat oleh factory di seeders lain

        foreach ($roles as $role) {
            $count = ($role === 'Dokter') ? $dokterUsersPerRole : $usersPerRole;
            for ($i = 1; $i <= $count; $i++) {
                User::factory()->create([
                    'name' => $role . ' ' . str_pad($i, 2, '0', STR_PAD_LEFT),
                    'email' => strtolower($role) . str_pad($i, 2, '0', STR_PAD_LEFT) . '@sisforumahsakit.com',
                ]);
            }
        }
    }
}
