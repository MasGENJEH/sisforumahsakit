<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PasienTindakanRequest;
use App\Http\Resources\PasienTindakanResource;
use App\Models\PasienTindakan;
use App\Services\Interfaces\PasienTindakanServiceInterface;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class PasienTindakanController extends Controller
{
    private PasienTindakanServiceInterface $pasienTindakanService;

    public function __construct(PasienTindakanServiceInterface $pasienTindakanService)
    {
        $this->pasienTindakanService = $pasienTindakanService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $this->authorize('viewAny', PasienTindakan::class);

        $fields = ['*'];

        $pasienTindakans = $this->pasienTindakanService->getAll($fields, 10);

        return PasienTindakanResource::collection($pasienTindakans);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(PasienTindakanRequest $request)
    {
        $this->authorize('create', PasienTindakan::class);

        $data = $request->validated();

        if (isset($data['waktu_tindakan'])) {
            $data['waktu_tindakan'] = Carbon::parse($data['waktu_tindakan'])->format('Y-m-d H:i:s');
        }

        $pasienTindakans = $this->pasienTindakanService->create($data);

        return response()->json(new PasienTindakanResource($pasienTindakans), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            $fields = ['*'];
            $pasienTindakans = $this->pasienTindakanService->getById($id, $fields);
            $this->authorize('view', $pasienTindakans);

            return response()->json(new PasienTindakanResource($pasienTindakans));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'tindakan not found',
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(PasienTindakanRequest $request, string $id)
    {
        try {
            $pasienTindakan = $this->pasienTindakanService->getById($id, ['*']);
            $this->authorize('update', $pasienTindakan);

            $pasienTindakans = $this->pasienTindakanService->update($id, $request->validated());

            return response()->json(new PasienTindakanResource($pasienTindakans));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'tindakan not found',
            ], 404);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $pasienTindakan = $this->pasienTindakanService->getById($id, ['*']);
            $this->authorize('delete', $pasienTindakan);

            $this->pasienTindakanService->delete($id);

            return response()->json([
                'message' => 'tindakan deleted success',
            ]);
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'tindakan not found',
            ], 404);
        }
    }
}
