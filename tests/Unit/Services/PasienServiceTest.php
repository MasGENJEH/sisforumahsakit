<?php

namespace Tests\Unit\Services;

use App\Models\Pasien;
use App\Repositories\Interfaces\PasienRepositoryInterface;
use App\Services\PasienService;
use Mockery;
use Tests\TestCase;

class PasienServiceTest extends TestCase
{
    public function test_service_delegates_create_to_repository(): void
    {
        $mockRepo = Mockery::mock(PasienRepositoryInterface::class);
        $expectedPasien = new Pasien(['nama' => 'Pasien Mock']);

        $mockRepo->shouldReceive('create')
            ->once()
            ->with(['nama' => 'Pasien Mock'])
            ->andReturn($expectedPasien);

        $service = new PasienService($mockRepo);

        $result = $service->create(['nama' => 'Pasien Mock']);

        $this->assertEquals('Pasien Mock', $result->nama);
    }

    public function test_service_delegates_get_by_id_to_repository(): void
    {
        $mockRepo = Mockery::mock(PasienRepositoryInterface::class);
        $expectedPasien = (new Pasien(['nama' => 'Pasien Mock']))->forceFill(['id' => 1]);

        $mockRepo->shouldReceive('getById')
            ->once()
            ->with(1, ['*'])
            ->andReturn($expectedPasien);

        $service = new PasienService($mockRepo);

        $result = $service->getById(1);

        $this->assertEquals(1, $result->id);
    }

    public function test_service_delegates_update_to_repository(): void
    {
        $mockRepo = Mockery::mock(PasienRepositoryInterface::class);
        $expectedPasien = (new Pasien(['nama' => 'Pasien Updated']))->forceFill(['id' => 1]);

        $mockRepo->shouldReceive('update')
            ->once()
            ->with(1, ['nama' => 'Pasien Updated'])
            ->andReturn($expectedPasien);

        $service = new PasienService($mockRepo);

        $result = $service->update(1, ['nama' => 'Pasien Updated']);

        $this->assertEquals('Pasien Updated', $result->nama);
    }

    public function test_service_delegates_delete_to_repository(): void
    {
        $mockRepo = Mockery::mock(PasienRepositoryInterface::class);

        $mockRepo->shouldReceive('delete')
            ->once()
            ->with(1)
            ->andReturn(true);

        $service = new PasienService($mockRepo);

        $result = $service->delete(1);

        $this->assertTrue($result);
    }

    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }
}
