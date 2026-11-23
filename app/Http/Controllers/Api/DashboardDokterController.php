<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AntrianDokter;
use App\Models\Dokter;
use App\Services\Interfaces\AntrianDokterServiceInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardDokterController extends Controller
{
    private AntrianDokterServiceInterface $antrianDokterService;

    public function __construct(AntrianDokterServiceInterface $antrianDokterService)
    {
        $this->antrianDokterService = $antrianDokterService;
    }

    /**
     * Get associated Dokter for the given Pegawai user.
     */
    /**
     * Get associated Dokter for the given user (User or Pegawai).
     */
    private function resolveDokter($user, ?int $requestedDokterId = null): ?Dokter
    {
        if (!$user) {
            return null;
        }

        if ($user->isAdmin()) {
            if ($requestedDokterId) {
                return Dokter::with('spesialisasi')->find($requestedDokterId);
            }

            return Dokter::with('spesialisasi')->first();
        }

        // 1. Direct relation: $user->dokter (if $user is User model: dokter() hasOne via user_id; if Pegawai: dokter() hasOne)
        if ($user->dokter) {
            return $user->dokter->load('spesialisasi');
        }

        // 2. If authenticated entity is Pegawai, check if related User has dokter
        if ($user instanceof \App\Models\Pegawai && $user->user_id) {
            $dokter = Dokter::with('spesialisasi')->where('user_id', $user->user_id)->first();
            if ($dokter) {
                return $dokter;
            }
        }

        // 3. Lookup by user_id directly
        $dokter = Dokter::with('spesialisasi')->where('user_id', $user->id)->first();
        if ($dokter) {
            return $dokter;
        }

        // 4. Try legacy pegawai_id lookup if column exists
        if (\Illuminate\Support\Facades\Schema::hasColumn('dokter', 'pegawai_id')) {
            $pegawaiId = ($user instanceof \App\Models\Pegawai) ? $user->id : ($user->pegawai?->id ?? null);
            if ($pegawaiId) {
                $dokter = Dokter::with('spesialisasi')->where('pegawai_id', $pegawaiId)->first();
                if ($dokter) {
                    return $dokter;
                }
            }
        }

        // 5. Fallback: match by name
        $rawName = $user->nama ?? $user->name ?? '';
        $name = trim(preg_replace('/^(dr\.|drg\.|prof\.)\s*/i', '', $rawName));
        if (!empty($name)) {
            $dokter = Dokter::with('spesialisasi')->where('nama', 'LIKE', "%{$name}%")->first();
            if ($dokter) {
                // Auto-link user_id for future efficiency
                $targetUserId = ($user instanceof \App\Models\User) ? $user->id : ($user->user_id ?? null);
                if ($targetUserId && !$dokter->user_id) {
                    $dokter->update(['user_id' => $targetUserId]);
                }

                return $dokter;
            }
        }

        return null;
    }

    /**
     * Get queue data for doctor dashboard.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak terautentikasi.',
            ], 401);
        }

        if (!$user->hasAnyRole(['Dokter', 'Admin'])) {
            return response()->json([
                'success' => false,
                'message' => 'Hanya Dokter dan Admin yang dapat mengakses dashboard ini.',
            ], 403);
        }

        $requestedDokterId = $request->query('dokter_id') ? (int) $request->query('dokter_id') : null;
        $dokter = $this->resolveDokter($user, $requestedDokterId);

        $allDokters = [];
        if ($user->isAdmin()) {
            $allDokters = Dokter::with('spesialisasi')->get();
        }

        if (!$dokter) {
            return response()->json([
                'success' => false,
                'message' => 'Data dokter untuk akun ini belum ditemukan.',
                'all_dokters' => $allDokters,
            ], 404);
        }

        $tanggal = $request->query('tanggal');
        $queueData = $this->antrianDokterService->getDashboardDokterData($dokter->id, $tanggal);

        return response()->json([
            'success' => true,
            'dokter' => $dokter,
            'all_dokters' => $allDokters,
            'antrian_menunggu' => $queueData['menunggu'],
            'antrian_dipanggil' => $queueData['dipanggil'],
            'antrian_riwayat' => $queueData['riwayat'],
        ]);
    }

    /**
     * Check if user is authorized to call/manage this antrian.
     */
    private function authorizeAntrianManagement($user, AntrianDokter $antrian): bool
    {
        if (!$user) {
            return false;
        }

        if ($user->isAdmin()) {
            return true;
        }

        if (!$user->hasRole('Dokter')) {
            return false;
        }

        $dokter = $this->resolveDokter($user);

        return $dokter && $dokter->id === $antrian->dokter_id;
    }

    /**
     * Call patient (set status to Dipanggil).
     */
    public function panggil(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        $antrian = AntrianDokter::findOrFail($id);

        if (!$this->authorizeAntrianManagement($user, $antrian)) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki hak akses untuk memanggil antrian ini.',
            ], 403);
        }

        $updated = $this->antrianDokterService->callPatient($antrian->id);

        return response()->json([
            'success' => true,
            'message' => "Pasien nomor {$updated->no_antrian} berhasil dipanggil.",
            'data' => $updated,
        ]);
    }

    /**
     * Start consultation (set status to Diproses).
     */
    public function mulaiPeriksa(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        $antrian = AntrianDokter::findOrFail($id);

        if (!$this->authorizeAntrianManagement($user, $antrian)) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki hak akses untuk memproses antrian ini.',
            ], 403);
        }

        $updated = $this->antrianDokterService->updateStatus($antrian->id, 'Diproses');

        return response()->json([
            'success' => true,
            'message' => "Pemeriksaan pasien nomor {$updated->no_antrian} dimulai.",
            'data' => $updated,
        ]);
    }

    /**
     * Skip patient (set status to Dilewati).
     */
    public function lewati(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        $antrian = AntrianDokter::findOrFail($id);

        if (!$this->authorizeAntrianManagement($user, $antrian)) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki hak akses untuk mengubah antrian ini.',
            ], 403);
        }

        $updated = $this->antrianDokterService->updateStatus($antrian->id, 'Dilewati');

        return response()->json([
            'success' => true,
            'message' => "Antrian pasien nomor {$updated->no_antrian} dilewati.",
            'data' => $updated,
        ]);
    }

    /**
     * Finish consultation (set status to Selesai).
     */
    public function selesai(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        $antrian = AntrianDokter::findOrFail($id);

        if (!$this->authorizeAntrianManagement($user, $antrian)) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki hak akses untuk menyelesaikan antrian ini.',
            ], 403);
        }

        $updated = $this->antrianDokterService->updateStatus($antrian->id, 'Selesai');

        return response()->json([
            'success' => true,
            'message' => "Pemeriksaan pasien nomor {$updated->no_antrian} telah selesai.",
            'data' => $updated,
        ]);
    }
}
