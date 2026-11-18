<?php

use App\Models\Dokter;
use App\Models\Spesialisasi;

test('can list all dokters via api', function () {
    Dokter::factory()->count(2)->create();

    $response = $this->getJson('/api/dokter');

    $response->assertOk()
        ->assertJsonStructure([
            'data' => [
                '*' => ['id', 'sip', 'nama', 'no_hp', 'spesialisasi_id', 'jadwal_praktik'],
            ],
        ]);
});

test('can create dokter via api', function () {
    $spesialisasi = Spesialisasi::factory()->create();

    $data = [
        'sip' => 'SIP/123/456/7890',
        'nama' => 'dr. Budi Santoso',
        'spesialisasi_id' => $spesialisasi->id,
        'no_hp' => '081234567890',
        'jadwal_praktik' => ['Senin', 'Rabu', 'Jumat'],
    ];

    $response = $this->postJson('/api/dokter', $data);

    $response->assertCreated()
        ->assertJsonPath('nama', 'dr. Budi Santoso')
        ->assertJsonPath('sip', 'SIP/123/456/7890');

    $this->assertDatabaseHas('dokter', [
        'nama' => 'dr. Budi Santoso',
        'sip' => 'SIP/123/456/7890',
    ]);
});

test('can show a dokter detail via api', function () {
    $dokter = Dokter::factory()->create();

    $response = $this->getJson("/api/dokter/{$dokter->id}");

    $response->assertOk()
        ->assertJsonPath('id', $dokter->id)
        ->assertJsonPath('nama', $dokter->nama);
});

test('can update dokter via api', function () {
    $dokter = Dokter::factory()->create();

    $response = $this->putJson("/api/dokter/{$dokter->id}", [
        'sip' => $dokter->sip,
        'nama' => 'dr. Dokter Diperbarui',
        'spesialisasi_id' => $dokter->spesialisasi_id,
        'no_hp' => '089876543210',
        'jadwal_praktik' => ['Selasa', 'Kamis'],
    ]);

    $response->assertOk()
        ->assertJsonPath('nama', 'dr. Dokter Diperbarui');

    $this->assertDatabaseHas('dokter', [
        'id' => $dokter->id,
        'nama' => 'dr. Dokter Diperbarui',
    ]);
});

test('can delete dokter via api', function () {
    $dokter = Dokter::factory()->create();

    $response = $this->deleteJson("/api/dokter/{$dokter->id}");

    $response->assertOk();

    $this->assertSoftDeleted('dokter', [
        'id' => $dokter->id,
    ]);
});
