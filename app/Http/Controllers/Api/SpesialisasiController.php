<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SpesialisasiRequest;
use App\Http\Resources\SpesialisasiResource;
use App\Models\Spesialisasi;
use App\Services\Interfaces\SpesialisasiServiceInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class SpesialisasiController extends Controller
{
    private SpesialisasiServiceInterface $spesialisasiService;

    public function __construct(SpesialisasiServiceInterface $spesialisasiService)
    {
        $this->spesialisasiService = $spesialisasiService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $this->authorize('viewAny', Spesialisasi::class);

        $fields = ['*'];

        $spesialisasi = $this->spesialisasiService->getAll($fields, 10);

        return SpesialisasiResource::collection($spesialisasi);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(SpesialisasiRequest $request)
    {
        $this->authorize('create', Spesialisasi::class);

        $spesialisasi = $this->spesialisasiService->create($request->validated());

        return response()->json(new SpesialisasiResource($spesialisasi), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $fields = ['*'];
        try {
            $spesialisasi = $this->spesialisasiService->getById($id, $fields);
            $this->authorize('view', $spesialisasi);

            return response()->json(new SpesialisasiResource($spesialisasi));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'spesialisasi not found',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(SpesialisasiRequest $request, string $id)
    {
        try {
            $spesialisasi = $this->spesialisasiService->getById($id, ['*']);
            $this->authorize('update', $spesialisasi);

            $spesialisasi = $this->spesialisasiService->update($id, $request->validated());

            return response()->json(new SpesialisasiResource($spesialisasi));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'spesialisasi not found',
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $spesialisasi = $this->spesialisasiService->getById($id, ['*']);
            $this->authorize('delete', $spesialisasi);

            $this->spesialisasiService->delete($id);

            return response()->json([
                'message' => 'spesialisasi deleted success',
            ]);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'spesialisasi not found',
            ], 404);
        }
    }
}
