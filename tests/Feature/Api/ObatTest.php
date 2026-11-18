<?php

use App\Models\Obat;

test('can list all obat via api', function () {
    Obat::factory()->count(3)->create();

    $response = $this->getJson('/api/obat');

    $response->assertOk()
        ->assertJsonStructure([
            'data' => [
                '*' => ['id', 'kode_obat', 'nama_obat', 'kategori', 'stok', 'harga'],
            ],
        ]);
});

test('can create obat via api', function () {
    $data = [
        'nama_obat' => 'Paracetamol 500mg',
        'kategori' => 'tablet',
        'stok' => 100,
        'harga' => 5000,
    ];

    $response = $this->postJson('/api/obat', $data);

    $response->assertCreated()
        ->assertJsonPath('stok', 100)
        ->assertJsonPath('harga', 5000);

    $this->assertDatabaseHas('obat', [
        'nama_obat' => 'PARACETAMOL 500MG',
        'stok' => 100,
    ]);
});

test('can show an obat detail via api', function () {
    $obat = Obat::factory()->create();

    $response = $this->getJson("/api/obat/{$obat->id}");

    $response->assertOk()
        ->assertJsonPath('id', $obat->id);
});

test('can update obat via api', function () {
    $obat = Obat::factory()->create();

    $response = $this->putJson("/api/obat/{$obat->id}", [
        'nama_obat' => 'Amoxicillin 500mg',
        'kategori' => 'kapsul',
        'stok' => 50,
        'harga' => 12000,
    ]);

    $response->assertStatus(201)
        ->assertJsonPath('stok', 50);

    $this->assertDatabaseHas('obat', [
        'id' => $obat->id,
        'nama_obat' => 'AMOXICILLIN 500MG',
        'stok' => 50,
    ]);
});

test('can delete obat via api', function () {
    $obat = Obat::factory()->create();

    $response = $this->deleteJson("/api/obat/{$obat->id}");

    $response->assertOk();

    $this->assertSoftDeleted('obat', [
        'id' => $obat->id,
    ]);
});
