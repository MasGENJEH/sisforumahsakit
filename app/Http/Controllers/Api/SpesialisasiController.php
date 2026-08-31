<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SpesialisasiResource;
use App\Services\SpesialisasiService;
use Illuminate\Http\Request;

class SpesialisasiController extends Controller
{
    private SpesialisasiService $spesialisasiService;

    public function __construct(SpesialisasiService $spesialisasiService)
    {
        $this->spesialisasiService = $spesialisasiService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $fields = ['*'];

        $spesialisasi = $this->spesialisasiService->getAll($fields, 10);

        return SpesialisasiResource::collection($spesialisasi);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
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
