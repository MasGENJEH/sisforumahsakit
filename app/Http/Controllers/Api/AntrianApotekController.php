<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AntrianApotekRequest;
use App\Http\Resources\AntrianApotekResource;
use App\Services\AntrianApotekService;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;

class AntrianApotekController extends Controller
{
    private AntrianApotekService $antrianApotekService;

    public function __construct(AntrianApotekService $antrianApotekService)
    {
        $this->antrianApotekService = $antrianApotekService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $fields = ['*'];

        $perPage = (int) $request->get('per_page', 10);
        $antrianApotek = $this->antrianApotekService->getAll($fields, $perPage, $request->all());

        return AntrianApotekResource::collection($antrianApotek);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(AntrianApotekRequest $request)
    {
        $antrianApotek = $this->antrianApotekService->create($request->validated());

        return response()->json(new AntrianApotekResource($antrianApotek), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $fields = ['*'];
        try {
            $antrianApotek = $this->antrianApotekService->getById($id, $fields);

            return response()->json(new AntrianApotekResource($antrianApotek));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'antrian not found',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(AntrianApotekRequest $request, string $id)
    {
        try {
            $antrianApotek = $this->antrianApotekService->update($id, $request->validated());

            return response()->json(new AntrianApotekResource($antrianApotek));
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
            $this->antrianApotekService->delete($id);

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
