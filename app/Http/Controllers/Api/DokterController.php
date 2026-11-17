<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\DokterRequest;
use App\Http\Resources\DokterResource;
use App\Services\Interfaces\DokterServiceInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class DokterController extends Controller
{
    private DokterServiceInterface $dokterService;

    public function __construct(DokterServiceInterface $dokterService)
    {
        $this->dokterService = $dokterService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $fields = ['*'];
        $dokters = $this->dokterService->getAll($fields, 5);

        return DokterResource::collection($dokters);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(DokterRequest $request)
    {
        $dokter = $this->dokterService->create($request->validated());

        return response()->json(new DokterResource($dokter), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            $fields = ['*'];

            $dokter = $this->dokterService->getById($id, $fields);

            return response()->json(new DokterResource($dokter));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'dokter not found',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(DokterRequest $request, string $id)
    {
        try {
            $dokter = $this->dokterService->update($id, $request->validated());

            return response()->json(new DokterResource($dokter));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'category not found',
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $this->dokterService->delete($id);

            return response()->json([
                'message' => 'dokter deleted success',
            ]);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'dokter not found',
            ], 404);
        }
    }
}
