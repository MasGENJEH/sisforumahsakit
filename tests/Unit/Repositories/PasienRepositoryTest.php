<?php

namespace Tests\Unit\Repositories;

use App\Models\Pasien;
use App\Repositories\PasienRepository;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PasienRepositoryTest extends TestCase
{
    use RefreshDatabase;

    protected PasienRepository $repository;

    protected function setUp(): void
    {
        parent::setUp();
        $this->repository = new PasienRepository();
    }

    public function test_can_create_pasien_via_repository(): void
    {
        $data = [
            'no_rm' => 'RM-111111',
            'nik' => '3201010101990002',
            'nama' => 'Pasien Test Unit',
            'tanggal_lahir' => '1995-01-01',
            'jenis_kelamin' => 'L',
            'alamat' => 'Alamat Unit Test',
            'no_hp' => '081111111111',
        ];

        $pasien = $this->repository->create($data);

        $this->assertInstanceOf(Pasien::class, $pasien);
        $this->assertEquals('Pasien Test Unit', $pasien->nama);
        $this->assertDatabaseHas('pasien', ['no_rm' => 'RM-111111']);
    }

    public function test_can_find_pasien_by_id(): void
    {
        $pasien = Pasien::factory()->create();

        $found = $this->repository->getById($pasien->id);

        $this->assertEquals($pasien->id, $found->id);
    }

    public function test_can_update_pasien(): void
    {
        $pasien = Pasien::factory()->create(['nama' => 'Nama Lama']);

        $updated = $this->repository->update($pasien->id, ['nama' => 'Nama Baru']);

        $this->assertEquals('Nama Baru', $updated->nama);
        $this->assertDatabaseHas('pasien', ['id' => $pasien->id, 'nama' => 'Nama Baru']);
    }

    public function test_can_delete_pasien(): void
    {
        $pasien = Pasien::factory()->create();

        $this->repository->delete($pasien->id);

        $this->assertSoftDeleted('pasien', ['id' => $pasien->id]);
    }
}
