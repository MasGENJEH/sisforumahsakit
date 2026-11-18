<?php

use App\Models\Pasien;

test('can list all pasiens via api', function () {
    Pasien::factory()->count(3)->create();

    $response = $this->getJson('/api/pasien');

    $response->assertOk()
        ->assertJsonStructure([
            'data' => [
                '*' => ['id', 'no_rm', 'nik', 'nama', 'tanggal_lahir', 'jenis_kelamin', 'alamat', 'no_hp'],
            ],
        ]);
});

test('can create pasien via api', function () {
    $data = [
        'no_rm' => 'RM-999999',
        'nik' => '3201010101990001',
        'nama' => 'Ahmad Dahlan',
        'tanggal_lahir' => '1990-05-15',
        'jenis_kelamin' => 'L',
        'alamat' => 'Jl. Kesehatan No. 10',
        'no_hp' => '081234567890',
    ];

    $response = $this->postJson('/api/pasien', $data);

    $response->assertCreated()
        ->assertJsonPath('nama', 'Ahmad Dahlan')
        ->assertJsonPath('no_rm', 'RM-999999');

    $this->assertDatabaseHas('pasien', [
        'nama' => 'Ahmad Dahlan',
        'no_rm' => 'RM-999999',
    ]);
});

test('can show a pasien detail via api', function () {
    $pasien = Pasien::factory()->create();

    $response = $this->getJson("/api/pasien/{$pasien->id}");

    $response->assertOk()
        ->assertJsonPath('id', $pasien->id)
        ->assertJsonPath('nama', $pasien->nama);
});

test('returns 404 when pasien is not found', function () {
    $response = $this->getJson('/api/pasien/99999');

    $response->assertNotFound();
});

test('can update pasien via api', function () {
    $pasien = Pasien::factory()->create();

    $response = $this->putJson("/api/pasien/{$pasien->id}", [
        'no_rm' => $pasien->no_rm,
        'nik' => $pasien->nik,
        'nama' => 'Nama Pasien Baru',
        'tanggal_lahir' => $pasien->tanggal_lahir,
        'jenis_kelamin' => $pasien->jenis_kelamin,
        'alamat' => 'Alamat Baru',
        'no_hp' => $pasien->no_hp,
    ]);

    $response->assertOk()
        ->assertJsonPath('nama', 'Nama Pasien Baru');

    $this->assertDatabaseHas('pasien', [
        'id' => $pasien->id,
        'nama' => 'Nama Pasien Baru',
    ]);
});

test('can delete pasien via api', function () {
    $pasien = Pasien::factory()->create();

    $response = $this->deleteJson("/api/pasien/{$pasien->id}");

    $response->assertOk();

    $this->assertSoftDeleted('pasien', [
        'id' => $pasien->id,
    ]);
});
