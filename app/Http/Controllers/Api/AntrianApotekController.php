<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AntrianApotekRequest;
use App\Http\Resources\AntrianApotekResource;
use App\Models\Pegawai;
use App\Services\Interfaces\AntrianApotekServiceInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AntrianApotekController extends Controller
{
    private AntrianApotekServiceInterface $antrianApotekService;

    public function __construct(AntrianApotekServiceInterface $antrianApotekService)
    {
        $this->antrianApotekService = $antrianApotekService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $fields = ['*'];

        $perPage = (int) $request->get('per_page', 10);
        $antrianApotek = $this->antrianApotekService->getAll($fields, $perPage, $request->all());

        return AntrianApotekResource::collection($antrianApotek);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(AntrianApotekRequest $request)
    {
        $data = $request->validated();

        // Otomatis isi pegawai_id dari user yang sedang login jika ada, atau gunakan yang dikirim request
        $data['pegawai_id'] = $this->resolvePegawaiIdFromAuthUser($data['pegawai_id'] ?? null);

        $antrianApotek = $this->antrianApotekService->create($data);
        $antrianApotek->load(['pegawai', 'pasien', 'resepObat']);

        return response()->json(new AntrianApotekResource($antrianApotek), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $fields = ['*'];
        try {
            $antrianApotek = $this->antrianApotekService->getById($id, $fields);

            return response()->json(new AntrianApotekResource($antrianApotek));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'antrian not found',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(AntrianApotekRequest $request, string $id)
    {
        try {
            $data = $request->validated();

            // Otomatis isi pegawai_id dari user yang sedang login jika ada, atau gunakan yang dikirim request
            $data['pegawai_id'] = $this->resolvePegawaiIdFromAuthUser($data['pegawai_id'] ?? null);

            $antrianApotek = $this->antrianApotekService->update($id, $data);
            $antrianApotek->load(['pegawai', 'pasien', 'resepObat']);

            return response()->json(new AntrianApotekResource($antrianApotek));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'antrian not found',
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $this->antrianApotekService->delete($id);

            return response()->json([
                'message' => 'antrian deleted success',
            ]);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'antrian not found',
            ], 404);
        }
    }

    /**
     * Resolve pegawai_id dari user yang login (jika sesi tersedia) atau dari
     * nilai yang dikirim request. Nilai request boleh berupa pegawai.id maupun users.id.
     */
    private function resolvePegawaiIdFromAuthUser(?int $fallback = null): ?int
    {
        $user = Auth::user();

        if ($user) {
            $pegawai = Pegawai::where('user_id', $user->id)
                ->whereIn('jabatan', ['Apoteker', 'Admin'])
                ->whereNull('deleted_at')
                ->first();

            if ($pegawai) {
                return $pegawai->id;
            }
        }

        if ($fallback === null) {
            return null;
        }

        return Pegawai::where('id', $fallback)
            ->whereIn('jabatan', ['Apoteker', 'Admin'])
            ->whereNull('deleted_at')
            ->value('id')
            ?? Pegawai::where('user_id', $fallback)
            ->whereIn('jabatan', ['Apoteker', 'Admin'])
            ->whereNull('deleted_at')
            ->value('id');
    }
}
