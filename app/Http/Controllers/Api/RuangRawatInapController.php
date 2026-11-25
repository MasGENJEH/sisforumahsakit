<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RuangRawatInapRequest;
use App\Http\Resources\RuangRawatInapResource;
use App\Models\RuangRawatInap;
use App\Services\Interfaces\RuangRawatInapServiceInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class RuangRawatInapController extends Controller
{
    private RuangRawatInapServiceInterface $ruangRawatInapService;

    public function __construct(RuangRawatInapServiceInterface $ruangRawatInapService)
    {
        $this->ruangRawatInapService = $ruangRawatInapService;
    }

    public function index()
    {
        $this->authorize('viewAny', RuangRawatInap::class);

        $fields = ['*'];
        $ruangRawatInap = $this->ruangRawatInapService->getAll($fields, 20);

        return RuangRawatInapResource::collection($ruangRawatInap);
    }

    public function summary()
    {
        $summary = $this->ruangRawatInapService->getSummaryByKelas();

        return response()->json($summary);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(RuangRawatInapRequest $request)
    {
        $this->authorize('create', RuangRawatInap::class);

        $ruangRawatInap = $this->ruangRawatInapService->create($request->validated());

        return response()->json(new RuangRawatInapResource($ruangRawatInap), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            $fields = ['*'];
            $ruangRawatInap = $this->ruangRawatInapService->getById((int) $id, $fields);
            $this->authorize('view', $ruangRawatInap);

            return response()->json(new RuangRawatInapResource($ruangRawatInap));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'ruangan not found',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(RuangRawatInapRequest $request, int $id)
    {
        try {
            $ruangRawatInap = $this->ruangRawatInapService->getById($id, ['*']);
            $this->authorize('update', $ruangRawatInap);

            $ruangRawatInap = $this->ruangRawatInapService->update($id, $request->validated());

            return response()->json(new RuangRawatInapResource($ruangRawatInap));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'ruangan not found',
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $ruangRawatInap = $this->ruangRawatInapService->getById((int) $id, ['*']);
            $this->authorize('delete', $ruangRawatInap);

            $this->ruangRawatInapService->delete($id);

            return response()->json([
                'message' => 'ruangan deleted success',
            ]);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'ruangan not found',
            ], 404);
        }
    }
}
