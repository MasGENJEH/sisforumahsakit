<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class ObatSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $data = [];

        $kategoris = [
            'Penyakit Dalam' => ['Paracetamol', 'Omeprazole', 'Metformin', 'Amlodipine', 'Simvastatin'],
            'Anak' => ['Sirup Paracetamol', 'Ambroxol Anak', 'Vitamin C Anak', 'Oralit'],
            'Bedah Umum' => ['Asam Mefenamat', 'Ketorolac', 'Ceftriaxone', 'Betadine'],
            'Kandungan' => ['Asam Folat', 'Zat Besi', 'Kalsium', 'Misoprostol'],
            'Saraf' => ['Gabapentin', 'Pregabalin', 'Ibuprofen', 'Mecobalamin'],
            'Umum' => ['Amoxicillin', 'Cetirizine', 'Loratadine', 'Vitamin B Complex']
        ];

        $counter = 1;
        foreach ($kategoris as $kategori => $obats) {
            foreach ($obats as $obat) {
                $data[] = [
                    'kode_obat' => 'OBT-' . str_pad($counter, 4, '0', STR_PAD_LEFT),
                    'nama_obat' => $obat,
                    'kategori' => $kategori,
                    'stok' => $faker->numberBetween(50, 500),
                    'harga' => $faker->randomElement([5000, 10000, 15000, 25000, 50000, 75000, 100000]),
                ];
                $counter++;
            }
        }

        // Add 50 more random drugs
        for ($i = 0; $i < 50; $i++) {
            $data[] = [
                'kode_obat' => 'OBT-' . str_pad($counter, 4, '0', STR_PAD_LEFT),
                'nama_obat' => 'Obat Acak ' . $faker->lexify('??????'),
                'kategori' => 'Umum',
                'stok' => $faker->numberBetween(10, 1000),
                'harga' => $faker->randomElement([10000, 20000, 30000]),
            ];
            $counter++;
        }

        foreach ($data as &$row) {
                $row['created_at'] = '2026-01-01 00:00:00';
                $row['updated_at'] = '2026-01-01 00:00:00';
            }
            DB::table('obat')->insert($data);
    }
}
