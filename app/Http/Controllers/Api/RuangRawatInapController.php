<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RuangRawatInapRequest;
use App\Http\Resources\RuangRawatInapResource;
use App\Services\RuangRawatInapService;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class RuangRawatInapController extends Controller
{
    private RuangRawatInapService $ruangRawatInapService;

    public function __construct(RuangRawatInapService $ruangRawatInapService)
    {
        $this->ruangRawatInapService = $ruangRawatInapService;
    }

    public function index()
    {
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
            $ruangRawatInap = $this->ruangRawatInapService->getById($fields, $id);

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
            $ruangRawatInap = $this->ruangRawatInapService->update($request->validated(), $id);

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
