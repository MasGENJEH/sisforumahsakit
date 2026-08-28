<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ObatRequest;
use App\Http\Resources\ObatResource;
use App\Services\ObatService;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class ObatController extends Controller
{
    private ObatService $obatService;

    public function __construct(ObatService $obatService)
    {
        $this->obatService = $obatService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $fields = ['*'];
        $obats = $this->obatService->getAll($fields, 20);

        return ObatResource::collection($obats);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ObatRequest $request)
    {
        $obats = $this->obatService->create($request->validated());

        return response()->json(new ObatResource($obats), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $fields = ['*'];
        try {
            $obats = $this->obatService->getById($id, $fields);

            return response()->json(new ObatResource($obats));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'obat not found',
            ], 404);
        }
    }

    public function update(ObatRequest $request, string $id)
    {
        try {
            $obats = $this->obatService->update($id, $request->validated());

            return response()->json(new ObatResource($obats), 201);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'obat not found',
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $this->obatService->delete($id);

            return response()->json([
                'message' => 'obat deleted success',
            ]);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'obat not found',
            ], 404);
        }
    }
}
