<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PegawaiRuanganRequest;
use App\Http\Resources\PegawaiRuanganResource;
use App\Models\PegawaiRuangan;
use App\Services\Interfaces\PegawaiRuanganServiceInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class PegawaiRuanganController extends Controller
{
    private PegawaiRuanganServiceInterface $pegawaiRuanganService;

    public function __construct(PegawaiRuanganServiceInterface $pegawaiRuanganService)
    {
        $this->pegawaiRuanganService = $pegawaiRuanganService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $this->authorize('viewAny', PegawaiRuangan::class);

        $fields = ['*'];

        $pegawaiRuangan = $this->pegawaiRuanganService->getAll($fields, 10);

        return PegawaiRuanganResource::collection($pegawaiRuangan);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(PegawaiRuanganRequest $request)
    {
        $this->authorize('create', PegawaiRuangan::class);

        $pegawaiRuangan = $this->pegawaiRuanganService->create($request->validated());

        return response()->json(new PegawaiRuanganResource($pegawaiRuangan), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $fields = ['*'];
        try {
            $pegawaiRuangan = $this->pegawaiRuanganService->getById($id, $fields);
            $this->authorize('view', $pegawaiRuangan);

            return response()->json(new PegawaiRuanganResource($pegawaiRuangan));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'pegawai not found',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(PegawaiRuanganRequest $request, string $id)
    {
        try {
            $pegawaiRuangan = $this->pegawaiRuanganService->getById($id, ['*']);
            $this->authorize('update', $pegawaiRuangan);

            $pegawaiRuangan = $this->pegawaiRuanganService->update($id, $request->validated());

            return response()->json(new PegawaiRuanganResource($pegawaiRuangan));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'pegawai not found',
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $pegawaiRuangan = $this->pegawaiRuanganService->getById($id, ['*']);
            $this->authorize('delete', $pegawaiRuangan);

            $this->pegawaiRuanganService->delete($id);

            return response()->json([
                'message' => 'pegawai deleted success',
            ]);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'pegawai not found',
            ], 404);
        }
    }
}
