<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RuangTindakanRequest;
use App\Http\Resources\RuangTindakanResource;
use App\Models\RuangTindakan;
use App\Services\Interfaces\RuangTindakanServiceInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class RuangTindakanController extends Controller
{
    private RuangTindakanServiceInterface $ruangTindakanService;

    public function __construct(RuangTindakanServiceInterface $ruangTindakanService)
    {
        $this->ruangTindakanService = $ruangTindakanService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $this->authorize('viewAny', RuangTindakan::class);

        $fields = ['*'];

        $ruangTindakans = $this->ruangTindakanService->getAll($fields, 10);

        return RuangTindakanResource::collection($ruangTindakans);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(RuangTindakanRequest $request)
    {
        $this->authorize('create', RuangTindakan::class);

        $ruangTindakan = $this->ruangTindakanService->create($request->validated());

        return response()->json(new RuangTindakanResource($ruangTindakan), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $fields = ['*'];
        try {
            $ruangTindakan = $this->ruangTindakanService->getById($id, $fields);
            $this->authorize('view', $ruangTindakan);

            return response()->json(new RuangTindakanResource($ruangTindakan));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'ruang not found',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(RuangTindakanRequest $request, string $id)
    {
        try {
            $ruangTindakan = $this->ruangTindakanService->getById($id, ['*']);
            $this->authorize('update', $ruangTindakan);

            $ruangTindakan = $this->ruangTindakanService->update($id, $request->validated());

            return response()->json(new RuangTindakanResource($ruangTindakan), 200);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'ruang not found',
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $ruangTindakan = $this->ruangTindakanService->getById($id, ['*']);
            $this->authorize('delete', $ruangTindakan);

            $this->ruangTindakanService->delete($id);

            return response()->json([
                'message' => 'ruang deleted success',
            ], 200);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'ruang not found',
            ], 404);
        }
    }
}
