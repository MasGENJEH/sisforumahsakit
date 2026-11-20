<?php

use App\Models\AntrianApotek;
use App\Models\AntrianDokter;
use App\Models\Dokter;
use App\Models\Pasien;
use App\Models\Pegawai;
use App\Models\ResepObat;
use App\Models\Spesialisasi;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('public user can access display poli for a specific doctor without authentication', function () {
    $spesialisasi = Spesialisasi::factory()->create(['nama_spesialisasi' => 'Poli Penyakit Dalam']);
    $dokter = Dokter::factory()->create([
        'spesialisasi_id' => $spesialisasi->id,
        'nama' => 'dr. Budi Santoso, Sp.PD',
    ]);

    $pasien1 = Pasien::factory()->create(['nama' => 'Pasien Sedang Dipanggil']);
    $pasienMenunggu = Pasien::factory()->count(5)->create();

    // Currently called patient
    $dipanggil = AntrianDokter::factory()->create([
        'dokter_id' => $dokter->id,
        'pasien_id' => $pasien1->id,
        'no_antrian' => 'A-001',
        'status' => 'Dipanggil',
        'tanggal_kunjungan' => date('Y-m-d'),
    ]);

    // Waiting patients
    foreach ($pasienMenunggu as $i => $p) {
        AntrianDokter::factory()->create([
            'dokter_id' => $dokter->id,
            'pasien_id' => $p->id,
            'no_antrian' => 'A-00' . ($i + 2),
            'status' => 'Menunggu',
            'tanggal_kunjungan' => date('Y-m-d'),
        ]);
    }

    $response = $this->getJson("/api/display/poli?dokter_id={$dokter->id}");

    $response->assertStatus(200)
        ->assertJsonStructure([
            'dokter' => ['id', 'nama', 'sip'],
            'dipanggil_aktif' => ['id', 'no_antrian', 'status', 'pasien'],
            'menunggu',
            'dipanggil_riwayat',
        ]);

    $json = $response->json();
    expect($json['dipanggil_aktif']['no_antrian'])->toBe('A-001')
        ->and(count($json['menunggu']))->toBe(4); // Max 4 waiting as per PRD
});

test('public user can access multi-poliklinik overview without authentication', function () {
    $spesialisasi = Spesialisasi::factory()->create();
    $dokter1 = Dokter::factory()->create(['spesialisasi_id' => $spesialisasi->id]);
    $dokter2 = Dokter::factory()->create(['spesialisasi_id' => $spesialisasi->id]);

    $response = $this->getJson('/api/display/poli/semua');

    $response->assertStatus(200);
    $json = $response->json();
    expect(count($json))->toBeGreaterThanOrEqual(2);
});

test('public user can access display apotek without authentication', function () {
    $pasien = Pasien::factory()->create(['nama' => 'Pasien Obat Siap']);
    $pegawai = Pegawai::factory()->create(['jabatan' => 'Apoteker']);
    $dokter = Dokter::factory()->create();
    $antrianDok = AntrianDokter::factory()->create(['dokter_id' => $dokter->id, 'pasien_id' => $pasien->id]);
    $resep = ResepObat::factory()->create([
        'antrian_dokter_id' => $antrianDok->id,
    ]);

    $antrianApotek = AntrianApotek::factory()->create([
        'resep_id' => $resep->id,
        'pasien_id' => $pasien->id,
        'pegawai_id' => $pegawai->id,
        'no_antrian_apotek' => 'F-001',
        'status' => 'Siap Diambil',
    ]);

    $response = $this->getJson('/api/display/apotek');

    $response->assertStatus(200)
        ->assertJsonStructure([
            'siap_diambil_aktif',
            'menunggu',
            'siap_diambil_riwayat',
        ]);

    $json = $response->json();
    expect($json['siap_diambil_aktif']['no_antrian_apotek'])->toBe('F-001');
});
