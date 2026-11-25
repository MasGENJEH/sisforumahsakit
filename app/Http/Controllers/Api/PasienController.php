<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PasienRequest;
use App\Http\Resources\PasienResource;
use App\Models\Pasien;
use App\Services\Interfaces\PasienServiceInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;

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
    public function index(Request $request)
    {
        $this->authorize('viewAny', Pasien::class);

        $fields = ['*'];
        $search = $request->query('search') ?? $request->query('q') ?? $request->query('nama');
        $perPage = (int) $request->query('per_page', 50);
        $pasiens = $this->pasienService->getAll($fields, $perPage, $search);

        return PasienResource::collection($pasiens);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(PasienRequest $request)
    {
        $this->authorize('create', Pasien::class);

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
            $this->authorize('view', $pasien);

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
            $pasien = $this->pasienService->getById($id, ['*']);
            $this->authorize('update', $pasien);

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
            $pasien = $this->pasienService->getById($id, ['*']);
            $this->authorize('delete', $pasien);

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
