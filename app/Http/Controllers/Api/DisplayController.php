<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Interfaces\AntrianApotekServiceInterface;
use App\Services\Interfaces\AntrianDokterServiceInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DisplayController extends Controller
{
    private AntrianDokterServiceInterface $antrianDokterService;
    private AntrianApotekServiceInterface $antrianApotekService;

    public function __construct(
        AntrianDokterServiceInterface $antrianDokterService,
        AntrianApotekServiceInterface $antrianApotekService
    ) {
        $this->antrianDokterService = $antrianDokterService;
        $this->antrianApotekService = $antrianApotekService;
    }

    /**
     * Display data for Poliklinik (Single doctor or all doctors).
     */
    public function displayPoli(Request $request): JsonResponse
    {
        $dokterId = $request->query('dokter_id');
        $tanggal = $request->query('tanggal');

        if ($dokterId) {
            $data = $this->antrianDokterService->getDisplayPoliData((int) $dokterId, $tanggal);
            return response()->json($data);
        }

        $data = $this->antrianDokterService->getAllDisplayPoliData($tanggal);
        return response()->json($data);
    }

    /**
     * Display data for all Polikliniks / Doctors.
     */
    public function displayPoliSemua(Request $request): JsonResponse
    {
        $tanggal = $request->query('tanggal');
        $data = $this->antrianDokterService->getAllDisplayPoliData($tanggal);
        return response()->json($data);
    }

    /**
     * Display data for Apotek / Farmasi.
     */
    public function displayApotek(Request $request): JsonResponse
    {
        $tanggal = $request->query('tanggal');
        $data = $this->antrianApotekService->getDisplayApotekData($tanggal);
        return response()->json($data);
    }
}
