<?php

use App\Models\AntrianDokter;
use App\Models\Dokter;
use App\Models\Pasien;
use App\Models\Pegawai;
use App\Models\Spesialisasi;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('unauthenticated user cannot access dashboard dokter API', function () {
    $response = $this->getJson('/api/dashboard-dokter');
    $response->assertStatus(401);
});

test('user without Dokter or Admin role cannot access dashboard dokter API', function () {
    $perawat = Pegawai::factory()->create(['jabatan' => 'Perawat']);

    $response = $this->actingAs($perawat)->getJson('/api/dashboard-dokter');
    $response->assertStatus(403);
});

test('dokter can access dashboard dokter and view today queue', function () {
    $spesialisasi = Spesialisasi::factory()->create(['nama_spesialisasi' => 'Poli Penyakit Dalam']);
    $pegawai = Pegawai::factory()->create([
        'nama' => 'dr. Handoko',
        'jabatan' => 'Dokter',
    ]);
    $dokter = Dokter::factory()->create([
        'pegawai_id' => $pegawai->id,
        'spesialisasi_id' => $spesialisasi->id,
        'nama' => 'dr. Handoko',
    ]);

    $pasien1 = Pasien::factory()->create(['nama' => 'Pasien 1']);
    $pasien2 = Pasien::factory()->create(['nama' => 'Pasien 2']);

    AntrianDokter::factory()->create([
        'dokter_id' => $dokter->id,
        'pasien_id' => $pasien1->id,
        'no_antrian' => 'A-001',
        'status' => 'Menunggu',
        'tanggal_kunjungan' => date('Y-m-d'),
    ]);

    AntrianDokter::factory()->create([
        'dokter_id' => $dokter->id,
        'pasien_id' => $pasien2->id,
        'no_antrian' => 'A-002',
        'status' => 'Dipanggil',
        'tanggal_kunjungan' => date('Y-m-d'),
    ]);

    $response = $this->actingAs($pegawai)->getJson('/api/dashboard-dokter');

    $response->assertStatus(200)
        ->assertJson([
            'success' => true,
            'dokter' => [
                'id' => $dokter->id,
                'nama' => $dokter->nama,
            ],
        ]);

    $json = $response->json();
    expect($json['antrian_dipanggil']['no_antrian'])->toBe('A-002')
        ->and(count($json['antrian_menunggu']))->toBe(1);
});

test('dokter can call a waiting patient and previous called becomes dilewati', function () {
    $pegawai = Pegawai::factory()->create(['jabatan' => 'Dokter']);
    $dokter = Dokter::factory()->create(['pegawai_id' => $pegawai->id]);

    $antrian1 = AntrianDokter::factory()->create([
        'dokter_id' => $dokter->id,
        'status' => 'Dipanggil',
        'tanggal_kunjungan' => date('Y-m-d'),
    ]);

    $antrian2 = AntrianDokter::factory()->create([
        'dokter_id' => $dokter->id,
        'status' => 'Menunggu',
        'tanggal_kunjungan' => date('Y-m-d'),
    ]);

    $response = $this->actingAs($pegawai)->patchJson("/api/antrian-dokter/{$antrian2->id}/panggil");

    $response->assertStatus(200)
        ->assertJson(['success' => true]);

    expect($antrian2->fresh()->status)->toBe('Dipanggil')
        ->and($antrian1->fresh()->status)->toBe('Dilewati');
});

test('dokter can transition patient status to diproses, dilewati, and selesai', function () {
    $pegawai = Pegawai::factory()->create(['jabatan' => 'Dokter']);
    $dokter = Dokter::factory()->create(['pegawai_id' => $pegawai->id]);

    $antrian = AntrianDokter::factory()->create([
        'dokter_id' => $dokter->id,
        'status' => 'Dipanggil',
        'tanggal_kunjungan' => date('Y-m-d'),
    ]);

    // Start examination (Diproses)
    $this->actingAs($pegawai)->patchJson("/api/antrian-dokter/{$antrian->id}/mulai-periksa")
        ->assertStatus(200)
        ->assertJson(['success' => true]);
    expect($antrian->fresh()->status)->toBe('Diproses');

    // Finish examination (Selesai)
    $this->actingAs($pegawai)->patchJson("/api/antrian-dokter/{$antrian->id}/selesai")
        ->assertStatus(200)
        ->assertJson(['success' => true]);
    expect($antrian->fresh()->status)->toBe('Selesai');

    // Skip patient (Dilewati)
    $antrian2 = AntrianDokter::factory()->create([
        'dokter_id' => $dokter->id,
        'status' => 'Dipanggil',
        'tanggal_kunjungan' => date('Y-m-d'),
    ]);

    $this->actingAs($pegawai)->patchJson("/api/antrian-dokter/{$antrian2->id}/lewati")
        ->assertStatus(200)
        ->assertJson(['success' => true]);
    expect($antrian2->fresh()->status)->toBe('Dilewati');
});

test('admin can manage calling for any doctor', function () {
    $admin = Pegawai::factory()->create(['jabatan' => 'Admin']);
    $dokter = Dokter::factory()->create();

    $antrian = AntrianDokter::factory()->create([
        'dokter_id' => $dokter->id,
        'status' => 'Menunggu',
        'tanggal_kunjungan' => date('Y-m-d'),
    ]);

    $response = $this->actingAs($admin)->patchJson("/api/antrian-dokter/{$antrian->id}/panggil");

    $response->assertStatus(200);
    expect($antrian->fresh()->status)->toBe('Dipanggil');
});
