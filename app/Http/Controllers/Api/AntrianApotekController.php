<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AntrianApotekResource;
use App\Services\AntrianApotekService;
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
    public function index()
    {
        $fields = ['*'];

        $antrianApotek = $this->antrianApotekService->getAll($fields, 10);

        return AntrianApotekResource::collection($antrianApotek);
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
