<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PasienRequest;
use App\Http\Resources\PasienResource;
use App\Services\Interfaces\PasienServiceInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class PasienController extends Controller
{
    private PasienServiceInterface $pasienService;

    public function __construct(PasienServiceInterface $pasienService)
    {
        $this->pasienService = $pasienService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $fields = ['*'];
        $pasiens = $this->pasienService->getAll($fields, 5);

        return PasienResource::collection($pasiens);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(PasienRequest $request)
    {
        $pasien = $this->pasienService->create($request->validated());

        return response()->json(new PasienResource($pasien), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $fields = ['*'];
        try {
            $pasien = $this->pasienService->getById($id, $fields);

            return response()->json(new PasienResource($pasien));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'Pasien not found.',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(PasienRequest $request, int $id)
    {
        try {
            $pasien = $this->pasienService->update($id, $request->validated());

            return response()->json(new PasienResource($pasien));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'pasien not found',
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $this->pasienService->delete($id);

            return response()->json([
                'message' => 'pasien deleted success',
            ]);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'pasien not found',
            ], 404);
        }
    }
}
