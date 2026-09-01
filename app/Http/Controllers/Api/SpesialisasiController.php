<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SpesialisasiRequest;
use App\Http\Resources\SpesialisasiResource;
use App\Services\SpesialisasiService;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class SpesialisasiController extends Controller
{
    private SpesialisasiService $spesialisasiService;

    public function __construct(SpesialisasiService $spesialisasiService)
    {
        $this->spesialisasiService = $spesialisasiService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $fields = ['*'];

        $spesialisasi = $this->spesialisasiService->getAll($fields, 10);

        return SpesialisasiResource::collection($spesialisasi);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(SpesialisasiRequest $request)
    {
        $fields = ['*'];

        $spesialisasi = $this->spesialisasiService->create($fields, $request->validated());

        return response()->json(new SpesialisasiResource($spesialisasi));
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $fields = ['*'];
        try {
            $spesialisasi = $this->spesialisasiService->getById($id, $fields);

            return response()->json(new SpesialisasiResource($spesialisasi));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'spesiaalisasi not found',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(SpesialisasiRequest $request, string $id)
    {
        try {
            $spesialisasi = $this->spesialisasiService->update($id, $request->validated());

            return response()->json(new SpesialisasiResource($spesialisasi));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'spesiaalisasi not found',
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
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
