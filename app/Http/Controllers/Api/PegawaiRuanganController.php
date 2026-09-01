<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PegawaiRuanganRequest;
use App\Http\Resources\PegawaiRuanganResource;
use App\Services\PegawaiRuanganService;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;

class PegawaiRuanganController extends Controller
{
    private PegawaiRuanganService $pegawaiRuanganService;

    public function __construct(PegawaiRuanganService $pegawaiRuanganService)
    {
        $this->pegawaiRuanganService = $pegawaiRuanganService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $fields = ['*'];

        $pegawaiRuangan = $this->pegawaiRuanganService->getAll($fields, 10);

        return PegawaiRuanganResource::collection($pegawaiRuangan);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(PegawaiRuanganRequest $request)
    {
        $pegawaiRuangan = $this->pegawaiRuanganService->create($request->validated());

        return response()->json(new PegawaiRuanganResource($pegawaiRuangan), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $fields = ['*'];
        try {
            $pegawaiRuangan = $this->pegawaiRuanganService->getById($id, $fields);

            return response()->json(new PegawaiRuanganResource($pegawaiRuangan));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'pegwai not found',
            ]);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
    }
}
