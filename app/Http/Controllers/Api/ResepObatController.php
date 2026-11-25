<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ResepObatRequest;
use App\Http\Resources\ResepObatResource;
use App\Models\ResepObat;
use App\Services\Interfaces\ResepObatServiceInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;

class ResepObatController extends Controller
{
    private ResepObatServiceInterface $resepObatService;

    public function __construct(ResepObatServiceInterface $resepObatService)
    {
        $this->resepObatService = $resepObatService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $this->authorize('viewAny', ResepObat::class);

        $fields = ['*'];
        $perPage = (int) $request->get('per_page', 10);
        $filters = [];

        if ($request->has('antrian_dokter_id')) {
            $filters['antrian_dokter_id'] = $request->get('antrian_dokter_id');
        }

        $resepObat = $this->resepObatService->getAll($fields, $perPage, $filters);

        return ResepObatResource::collection($resepObat);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ResepObatRequest $request)
    {
        $this->authorize('create', ResepObat::class);

        $resepObat = $this->resepObatService->create($request->validated());

        return response()->json(new ResepObatResource($resepObat), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $fields = ['*'];
        try {
            $resepObat = $this->resepObatService->getById($id, $fields);
            $this->authorize('view', $resepObat);

            return response()->json(new ResepObatResource($resepObat));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'resep not found',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(ResepObatRequest $request, string $id)
    {
        try {
            $resepObat = $this->resepObatService->getById($id, ['*']);
            $this->authorize('update', $resepObat);

            $resepObat = $this->resepObatService->update($id, $request->validated());

            return response()->json(new ResepObatResource($resepObat));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'resep not found',
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $resepObat = $this->resepObatService->getById($id, ['*']);
            $this->authorize('delete', $resepObat);

            $this->resepObatService->delete($id);

            return response()->json([
                'message' => 'resep deleted success',
            ]);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'resep not found',
            ], 404);
        }
    }
}
