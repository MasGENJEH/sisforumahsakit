<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ObatRequest;
use App\Http\Resources\ObatResource;
use App\Models\Obat;
use App\Services\Interfaces\ObatServiceInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;

class ObatController extends Controller
{
    private ObatServiceInterface $obatService;

    public function __construct(ObatServiceInterface $obatService)
    {
        $this->obatService = $obatService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $this->authorize('viewAny', Obat::class);

        $fields = ['*'];
        $perPage = max(1, min((int) $request->query('per_page', 20), 1000));
        $obats = $this->obatService->getAll($fields, $perPage);

        return ObatResource::collection($obats);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ObatRequest $request)
    {
        $this->authorize('create', Obat::class);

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
            $this->authorize('view', $obats);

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
            $obat = $this->obatService->getById($id, ['*']);
            $this->authorize('update', $obat);

            $obats = $this->obatService->update($id, $request->validated());

            return response()->json(new ObatResource($obats));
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
            $obat = $this->obatService->getById($id, ['*']);
            $this->authorize('delete', $obat);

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
