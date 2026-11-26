<?php

namespace App\Services;

use App\Models\RuangRawatInap;
use App\Repositories\Interfaces\PendaftaranRawatInapRepositoryInterface;
use App\Services\Interfaces\PendaftaranRawatInapServiceInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PendaftaranRawatInapService extends BaseService implements PendaftaranRawatInapServiceInterface
{
    /**
     * @var array<string> Status yang dianggap pasien sudah keluar (kamar tidak terpakai)
     */
    protected const STATUS_KELUAR = ['Selesai', 'Pulang', 'Rujuk'];

    public function __construct(PendaftaranRawatInapRepositoryInterface $pendaftaranRawatInapRepository)
    {
        parent::__construct($pendaftaranRawatInapRepository);
    }

    public function getAll(array $fields = ['*'], int $perPage = 15, ?string $status = null)
    {
        return $this->repository->getAll($fields, $perPage, $status);
    }

    /**
     * {@inheritDoc}
     *
     * Saat pendaftaran baru dibuat dengan status 'Dirawat',
     * kolom 'terisi' pada ruang rawat inap akan bertambah 1.
     */
    public function create(array $data)
    {
        return DB::transaction(function () use ($data) {
            $pendaftaran = $this->repository->create($data);

            $this->handleTerisiOnCreate($pendaftaran);

            return $pendaftaran->fresh(['ruangRawatInap']);
        });
    }

    /**
     * {@inheritDoc}
     *
     * Saat data diupdate:
     * - Jika status berubah dari 'Dirawat' ke 'Selesai/Pulang/Rujuk': terisi berkurang 1
     * - Jika status berubah dari 'Selesai/Pulang/Rujuk' ke 'Dirawat': terisi bertambah 1
     * - Jika ruangan berubah (dan status 'Dirawat'): ruang lama terisi berkurang 1, ruang baru terisi bertambah 1
     */
    public function update(int $id, array $data)
    {
        return DB::transaction(function () use ($id, $data) {
            $existing = $this->getModel()->findOrFail($id);

            $oldRuangId = $existing->ruang_rawat_inap_id;
            $oldStatus = $existing->status;

            $pendaftaran = $this->repository->update($id, $data);

            $newRuangId = $pendaftaran->ruang_rawat_inap_id;
            $newStatus = $pendaftaran->status;

            $this->handleTerisiOnUpdate($oldRuangId, $oldStatus, $newRuangId, $newStatus);

            return $pendaftaran->fresh(['ruangRawatInap']);
        });
    }

    /**
     * {@inheritDoc}
     *
     * Saat data dihapus (soft delete), jika statusnya 'Dirawat',
     * kolom 'terisi' pada ruang rawat inap akan berkurang 1.
     */
    public function delete(int $id)
    {
        return DB::transaction(function () use ($id) {
            $record = $this->getModel()->findOrFail($id);

            $isOccupied = $record->status === 'Dirawat';
            $ruangId = $record->ruang_rawat_inap_id;

            $result = $this->repository->delete($id);

            if ($isOccupied) {
                $this->decrementTerisi($ruangId);
            }

            return $result;
        });
    }

    /**
     * Handle increment 'terisi' saat pendaftaran baru dibuat.
     */
    protected function handleTerisiOnCreate(object $pendaftaran): void
    {
        if ($pendaftaran->status !== 'Dirawat') {
            return;
        }

        $this->incrementTerisi((int) $pendaftaran->ruang_rawat_inap_id);
    }

    /**
     * Handle perubahan 'terisi' saat data diupdate.
     */
    protected function handleTerisiOnUpdate(
        int $oldRuangId,
        string $oldStatus,
        int $newRuangId,
        string $newStatus
    ): void {
        $oldIsOccupied = $oldStatus === 'Dirawat';
        $newIsOccupied = $newStatus === 'Dirawat';
        $ruangChanged = $oldRuangId !== $newRuangId;

        // Jika ruangan tidak berubah
        if (!$ruangChanged) {
            if ($oldIsOccupied && !$newIsOccupied) {
                // Dirawat -> Selesai/Pulang/Rujuk: kamar menjadi kosong
                $this->decrementTerisi($oldRuangId);
            } elseif (!$oldIsOccupied && $newIsOccupied) {
                // Selesai/Pulang/Rujuk -> Dirawat: kamar menjadi terisi
                $this->incrementTerisi($oldRuangId);
            }
            // Jika status sama (Dirawat->Dirawat atau non-Dirawat->non-Dirawat): tidak ada perubahan
            return;
        }

        // Jika ruangan berubah
        if ($oldIsOccupied) {
            $this->decrementTerisi($oldRuangId);
        }

        if ($newIsOccupied) {
            $this->incrementTerisi($newRuangId);
        }
    }

    /**
     * Increment kolom 'terisi' pada ruang rawat inap.
     *
     * @throws ValidationException jika kapasitas sudah penuh
     */
    protected function incrementTerisi(int $ruangId): void
    {
        $ruang = RuangRawatInap::where('id', $ruangId)->lockForUpdate()->firstOrFail();

        if ($ruang->terisi >= $ruang->kapasitas) {
            throw ValidationException::withMessages([
                'ruang_rawat_inap_id' => "Ruang {$ruang->nama_ruangan} sudah penuh (kapasitas: {$ruang->kapasitas}, terisi: {$ruang->terisi}).",
            ]);
        }

        $ruang->increment('terisi');
    }

    /**
     * Decrement kolom 'terisi' pada ruang rawat inap.
     */
    protected function decrementTerisi(int $ruangId): void
    {
        $ruang = RuangRawatInap::where('id', $ruangId)->lockForUpdate()->firstOrFail();

        if ($ruang->terisi > 0) {
            $ruang->decrement('terisi');
        }
    }

    /**
     * Get the underlying Eloquent model.
     */
    protected function getModel(): Model
    {
        return $this->getRepository()->getModel();
    }
}
