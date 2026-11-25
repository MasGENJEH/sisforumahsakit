<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PegawaiRequest;
use App\Http\Resources\PegawaiResource;
use App\Models\Pegawai;
use App\Services\Interfaces\PegawaiServiceInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class PegawaiController extends Controller
{
    protected PegawaiServiceInterface $pegawaiService;

    public function __construct(PegawaiServiceInterface $pegawaiService)
    {
        $this->pegawaiService = $pegawaiService;
    }

    public function index()
    {
        $this->authorize('viewAny', Pegawai::class);

        $fields = ['*'];
        $pegawais = $this->pegawaiService->getAll($fields, 20);

        return PegawaiResource::collection($pegawais);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(PegawaiRequest $request)
    {
        $this->authorize('create', Pegawai::class);

        $pegawai = $this->pegawaiService->create($request->validated());

        return response()->json(new PegawaiResource($pegawai), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            $fields = ['*'];
            $pegawais = $this->pegawaiService->getById($id, $fields);
            $this->authorize('view', $pegawais);

            return response()->json(new PegawaiResource($pegawais));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'pegawai not found',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(PegawaiRequest $request, string $id)
    {
        try {
            $pegawai = $this->pegawaiService->getById($id, ['*']);
            $this->authorize('update', $pegawai);

            $pegawai = $this->pegawaiService->update($id, $request->validated());

            return response()->json(new PegawaiResource($pegawai));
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
            $pegawai = $this->pegawaiService->getById($id, ['*']);
            $this->authorize('delete', $pegawai);

            $this->pegawaiService->delete($id);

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
