<?php

use App\Models\AntrianDokter;
use App\Models\Dokter;
use App\Models\Pasien;
use App\Models\Pegawai;
use App\Models\ResepObat;
use App\Models\Spesialisasi;

beforeEach(function () {
    $this->spesialisasi = Spesialisasi::create([
        'kode_spesialisasi' => 'UMUM',
        'nama_spesialisasi' => 'Umum',
    ]);

    $this->dokter = Dokter::create([
        'sip' => 'SIP-12345',
        'nama' => 'dr. John Doe',
        'spesialisasi_id' => $this->spesialisasi->id,
        'no_hp' => '08123456789',
        'jadwal_praktik' => ['Senin', 'Selasa'],
    ]);

    $this->pasien = Pasien::create([
        'no_rm' => 'RM-0001',
        'nik' => '1234567890123456',
        'nama' => 'Pasien A',
        'tanggal_lahir' => '1990-01-01',
        'jenis_kelamin' => 'L',
        'alamat' => 'Jl. Merdeka No. 1',
        'no_hp' => '08123456780',
    ]);

    $this->antrianDokter = AntrianDokter::create([
        'no_antrian' => 'POLI-0001',
        'pasien_id' => $this->pasien->id,
        'dokter_id' => $this->dokter->id,
        'tanggal_kunjungan' => now()->toDateString(),
        'keluhan' => 'Demam tinggi',
        'status' => 'Selesai',
    ]);

    $this->resepObat = ResepObat::create([
        'antrian_dokter_id' => $this->antrianDokter->id,
        'catatan_dokter' => 'Minum obat teratur',
    ]);

    $this->apoteker = Pegawai::create([
        'nip' => 'PEG-001',
        'nama' => 'Apoteker Jane',
        'jabatan' => 'Apoteker',
        'no_hp' => '08123456781',
        'email' => 'jane@hospital.com',
        'password' => bcrypt('password'),
    ]);

    $this->perawat = Pegawai::create([
        'nip' => 'PEG-002',
        'nama' => 'Perawat Bob',
        'jabatan' => 'Perawat',
        'no_hp' => '08123456782',
        'email' => 'bob@hospital.com',
        'password' => bcrypt('password'),
    ]);
});

test('can create antrian apotek with pegawai whose jabatan is Apoteker', function () {
    $response = $this->postJson('/api/antrian-apotek', [
        'resep_id' => $this->resepObat->id,
        'pasien_id' => $this->pasien->id,
        'pegawai_id' => $this->apoteker->id,
        'status' => 'Menunggu Racik',
    ]);

    $response->assertCreated()
        ->assertJsonPath('pegawai_id', $this->apoteker->id);
});

test('cannot create antrian apotek with pegawai whose jabatan is not Apoteker', function () {
    $response = $this->postJson('/api/antrian-apotek', [
        'resep_id' => $this->resepObat->id,
        'pasien_id' => $this->pasien->id,
        'pegawai_id' => $this->perawat->id,
        'status' => 'Menunggu Racik',
    ]);

    $response->assertStatus(422)
        ->assertJsonValidationErrors(['pegawai_id'])
        ->assertJsonFragment([
            'pegawai_id' => ['Pegawai yang didaftarkan harus memiliki jabatan Apoteker.'],
        ]);
});

test('cannot create antrian apotek with non-existent pegawai', function () {
    $response = $this->postJson('/api/antrian-apotek', [
        'resep_id' => $this->resepObat->id,
        'pasien_id' => $this->pasien->id,
        'pegawai_id' => 9999,
        'status' => 'Menunggu Racik',
    ]);

    $response->assertStatus(422)
        ->assertJsonValidationErrors(['pegawai_id'])
        ->assertJsonFragment([
            'pegawai_id' => ['Pegawai yang didaftarkan harus memiliki jabatan Apoteker.'],
        ]);
});

test('can create antrian apotek with null pegawai', function () {
    $response = $this->postJson('/api/antrian-apotek', [
        'resep_id' => $this->resepObat->id,
        'pasien_id' => $this->pasien->id,
        'pegawai_id' => null,
        'status' => 'Menunggu Racik',
    ]);

    $response->assertCreated()
        ->assertJsonPath('pegawai_id', null);
});
