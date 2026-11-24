<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Faker\Factory as Faker;
use App\Models\User;

class PegawaiSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $data = [];

        // Ambil user yang sudah dibuat oleh UserSeeder, dikelompokkan per role
        $adminUserIds = User::where('email', 'like', 'admin%@sisforumahsakit.com')->pluck('id')->toArray();
        $resepsionisUserIds = User::where('email', 'like', 'resepsionis%@sisforumahsakit.com')->pluck('id')->toArray();
        $apotekerUserIds = User::where('email', 'like', 'apoteker%@sisforumahsakit.com')->pluck('id')->toArray();
        $perawatUserIds = User::where('email', 'like', 'perawat%@sisforumahsakit.com')->pluck('id')->toArray();

        // Helper untuk ambil user ID secara unik (dihapus dari array setelah digunakan)
        $getUniqueUserId = function (array &$userIds): ?int {
            if (empty($userIds)) {
                return null;
            }
            return array_shift($userIds);
        };

        // Distribusi jabatan tetap (total 50 pegawai, semua dapat user_id unik 1:1)
        // Admin: 1, Resepsionis: 16, Apoteker: 16, Perawat: 17
        $distribusi = [
            ['jabatan' => 'Admin', 'jumlah' => 10, 'userIds' => &$adminUserIds],
            ['jabatan' => 'Resepsionis', 'jumlah' => 16, 'userIds' => &$resepsionisUserIds],
            ['jabatan' => 'Apoteker', 'jumlah' => 16, 'userIds' => &$apotekerUserIds],
            ['jabatan' => 'Perawat', 'jumlah' => 17, 'userIds' => &$perawatUserIds],
        ];

        $counter = 1;
        foreach ($distribusi as $group) {
            $jabatan = $group['jabatan'];
            $jumlah = $group['jumlah'];
            $userIds = &$group['userIds'];

            for ($j = 0; $j < $jumlah; $j++) {
                $data[] = [
                    'user_id' => $getUniqueUserId($userIds),
                    'nip' => 'PEG-' . str_pad($counter, 3, '0', STR_PAD_LEFT),
                    'nama' => $faker->name,
                    'jabatan' => $jabatan,
                    'no_hp' => substr($faker->phoneNumber, 0, 15),
                ];
                $counter++;
            }
        }

        foreach ($data as &$row) {
            $row['created_at'] = '2026-01-01 00:00:00';
            $row['updated_at'] = '2026-01-01 00:00:00';
        }
        DB::table('pegawai')->insert($data);
    }
}
