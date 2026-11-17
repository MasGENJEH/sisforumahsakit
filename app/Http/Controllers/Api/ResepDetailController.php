<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ResepDetailRequest;
use App\Http\Resources\ResepDetailResource;
use App\Services\ResepDetailService;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;

class ResepDetailController extends Controller
{
    private ResepDetailService $resepDetailService;

    public function __construct(ResepDetailService $resepDetailService)
    {
        $this->resepDetailService = $resepDetailService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $fields = ['*'];
        $perPage = (int) $request->get('per_page', 10);
        $filters = [];

        if ($request->has('resep_id')) {
            $filters['resep_id'] = $request->get('resep_id');
        }

        $resepDetail = $this->resepDetailService->getAll($fields, $perPage, $filters);

        return ResepDetailResource::collection($resepDetail);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ResepDetailRequest $request)
    {
        $resepDetail = $this->resepDetailService->create($request->validated());

        return response()->json(new ResepDetailResource($resepDetail), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $fields = ['*'];
        try {
            $resepDetail = $this->resepDetailService->getById($id, $fields);

            return response()->json(new ResepDetailResource($resepDetail));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'detail not found',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(ResepDetailRequest $request, string $id)
    {
        try {
            $resepDetail = $this->resepDetailService->update($id, $request->validated());

            return response()->json(new ResepDetailResource($resepDetail));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'detail not found',
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $this->resepDetailService->delete($id);

            return response()->json([
                'message' => 'detail deleted success',
            ]);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'detail not found',
            ], 404);
        }
    }
}
