<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\RuangTindakanResource;
use App\Services\RuangTindakanService;
use Illuminate\Http\Request;

class RuangTindakanController extends Controller
{
    private RuangTindakanService $ruangTindakanService;

    public function __construct(RuangTindakanService $ruangTindakanService)
    {
        $this->ruangTindakanService = $ruangTindakanService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $fields = ['*'];

        $ruangTindakans = $this->ruangTindakanService->getAll($fields, 10);

        return RuangTindakanResource::collection($ruangTindakans);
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
