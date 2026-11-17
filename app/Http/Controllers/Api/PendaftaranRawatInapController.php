<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PendaftaranRawatInapResource;
use App\Services\PendaftaranRawatInapService;
use Illuminate\Http\Request;

class PendaftaranRawatInapController extends Controller
{
    protected PendaftaranRawatInapService $pendaftaranRawatInapService;

    public function __construct(PendaftaranRawatInapService $pendaftaranRawatInapService)
    {
        $this->pendaftaranRawatInapService = $pendaftaranRawatInapService;
    }

    public function index()
    {
        $fields = ['*'];
        $pendaftaranRawatInaps = $this->pendaftaranRawatInapService->getAll($fields, 5);

        return PendaftaranRawatInapResource::collection($pendaftaranRawatInaps);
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
