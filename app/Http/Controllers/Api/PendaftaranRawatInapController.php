<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PendaftaranRawatInapRequest;
use App\Http\Resources\PendaftaranRawatInapResource;
use App\Models\PendaftaranRawatInap;
use App\Services\Interfaces\PendaftaranRawatInapServiceInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class PendaftaranRawatInapController extends Controller
{
    protected PendaftaranRawatInapServiceInterface $pendaftaranRawatInapService;

    public function __construct(PendaftaranRawatInapServiceInterface $pendaftaranRawatInapService)
    {
        $this->pendaftaranRawatInapService = $pendaftaranRawatInapService;
    }

    public function index(\Illuminate\Http\Request $request)
    {
        $this->authorize('viewAny', PendaftaranRawatInap::class);

        $fields = ['*'];
        $status = $request->query('status');
        $pendaftaranRawatInaps = $this->pendaftaranRawatInapService->getAll($fields, 20, $status);

        return PendaftaranRawatInapResource::collection($pendaftaranRawatInaps);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(PendaftaranRawatInapRequest $request)
    {
        $this->authorize('create', PendaftaranRawatInap::class);

        $pendaftaranRawatInap = $this->pendaftaranRawatInapService->create($request->validated());

        return response()->json(new PendaftaranRawatInapResource($pendaftaranRawatInap), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $fields = ['*'];
        try {
            $pendaftaranRawatInap = $this->pendaftaranRawatInapService->getById($id, $fields);
            $this->authorize('view', $pendaftaranRawatInap);

            return response()->json(new PendaftaranRawatInapResource($pendaftaranRawatInap));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'Pendaftaran rawat inap not found.',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(PendaftaranRawatInapRequest $request, string $id)
    {
        try {
            $pendaftaranRawatInap = $this->pendaftaranRawatInapService->getById($id, ['*']);
            $this->authorize('update', $pendaftaranRawatInap);

            $pendaftaranRawatInap = $this->pendaftaranRawatInapService->update((int) $id, $request->validated());

            return response()->json(new PendaftaranRawatInapResource($pendaftaranRawatInap));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'Pendaftaran rawat inap not found.',
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $pendaftaranRawatInap = $this->pendaftaranRawatInapService->getById($id, ['*']);
            $this->authorize('delete', $pendaftaranRawatInap);

            $this->pendaftaranRawatInapService->delete((int) $id);

            return response()->json([
                'message' => 'Pendaftaran rawat inap deleted successfully.',
            ]);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'Pendaftaran rawat inap not found.',
            ], 404);
        }
    }
}
