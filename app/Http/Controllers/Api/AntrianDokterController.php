<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AntrianDokterRequest;
use App\Http\Resources\AntrianDokterResource;
use App\Models\AntrianDokter;
use App\Services\Interfaces\AntrianDokterServiceInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;

class AntrianDokterController extends Controller
{
    private AntrianDokterServiceInterface $antrianDokterService;

    public function __construct(AntrianDokterServiceInterface $antrianDokterService)
    {
        $this->antrianDokterService = $antrianDokterService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $this->authorize('viewAny', AntrianDokter::class);

        $fields = ['*'];

        $perPage = (int) $request->get('per_page', 10);
        $antrianDokters = $this->antrianDokterService->getAll($fields, $perPage, $request->all());

        return AntrianDokterResource::collection($antrianDokters);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(AntrianDokterRequest $request)
    {
        $this->authorize('create', AntrianDokter::class);

        $antrianDokters = $this->antrianDokterService->create($request->validated());

        return response()->json(new AntrianDokterResource($antrianDokters), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $fields = ['*'];
        try {
            $antrianDokters = $this->antrianDokterService->getById($id, $fields);
            $this->authorize('view', $antrianDokters);

            return response()->json(new AntrianDokterResource($antrianDokters));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'antrian not found',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(AntrianDokterRequest $request, string $id)
    {
        try {
            $antrianDokter = $this->antrianDokterService->getById($id, ['*']);
            $this->authorize('update', $antrianDokter);

            $antrianDokter = $this->antrianDokterService->update($id, $request->validated());

            return response()->json(new AntrianDokterResource($antrianDokter));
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
            $antrianDokter = $this->antrianDokterService->getById($id, ['*']);
            $this->authorize('delete', $antrianDokter);

            $this->antrianDokterService->delete($id);

            return response()->json([
                'message' => 'antrian deleted success',
            ]);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'antrian not found',
            ], 404);
        }
    }
}
