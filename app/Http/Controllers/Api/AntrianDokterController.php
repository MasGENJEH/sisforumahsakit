<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AntrianDokterResource;
use App\Services\AntrianDokterService;
use Illuminate\Http\Request;

class AntrianDokterController extends Controller
{
    private AntrianDokterService $antrianDokterService;

    public function __construct(AntrianDokterService $antrianDokterService)
    {
        $this->antrianDokterService = $antrianDokterService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $fields = ['*'];

        $antrianDokters = $this->antrianDokterService->getAll($fields, 20);

        return AntrianDokterResource::collection($antrianDokters);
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
