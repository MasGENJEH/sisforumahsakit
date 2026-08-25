<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Faker\Factory as Faker;

class PegawaiSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $data = [];
        $password = Hash::make('password');

        // Admin
        $data[] = [
            'nip' => 'PEG-001',
            'nama' => 'Admin SIMRS',
            'jabatan' => 'Admin',
            'no_hp' => '081234567890',
            'email' => 'admin@simrs.com',
            'password' => $password,
        ];

        // Random 49 Pegawai
        $jabatans = ['Resepsionis', 'Apoteker', 'Perawat'];
        for ($i = 2; $i <= 50; $i++) {
            $data[] = [
                'nip' => 'PEG-' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'nama' => $faker->name,
                'jabatan' => $faker->randomElement($jabatans),
                'no_hp' => substr($faker->phoneNumber, 0, 15),
                'email' => $faker->unique()->safeEmail,
                'password' => $password,
            ];
        }

        foreach ($data as &$row) {
                $row['created_at'] = '2026-01-01 00:00:00';
                $row['updated_at'] = '2026-01-01 00:00:00';
            }
            DB::table('pegawai')->insert($data);
    }
}
