<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PasienTindakanResource;
use App\Services\PasienTindakanService;
use Illuminate\Http\Request;

class PasienTindakanController extends Controller
{
    private PasienTindakanService $pasienTindakanService;

    public function __construct(PasienTindakanService $pasienTindakanService)
    {
        $this->pasienTindakanService = $pasienTindakanService;
    }
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
        $fields = ['*'];

        $pasienTindakans = $this->pasienTindakanService->getAll($fields, 10);

        return PasienTindakanResource::collection($pasienTindakans);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
