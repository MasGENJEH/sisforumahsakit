<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Pegawai;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class RoleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Pegawai::whereNotNull('jabatan')
            ->select('id', 'nip', 'nama', 'jabatan')
            ->get()
            ->unique('jabatan');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'jabatan' => 'required|string|max:50',
        ]);

        $roleExists = Pegawai::where('jabatan', $validated['jabatan'])->exists();

        if ($roleExists) {
            return response()->json([
                'message' => 'Role dengan jabatan ' . $validated['jabatan'] . ' sudah ada.',
                'pegawai' => Pegawai::where('jabatan', $validated['jabatan'])->first()
            ], 200);
        }

        do {
            $nip = 'OTOMATIS-' . strtoupper(Str::random(6));
        } while (Pegawai::withTrashed()->where('nip', $nip)->exists());

        $pegawai = Pegawai::create([
            'nip' => $nip,
            'nama' => ucfirst(strtolower($validated['jabatan'])) . ' Utama',
            'jabatan' => $validated['jabatan'],
            'no_hp' => '08' . substr(md5($validated['jabatan']), 0, 8),
            'email' => strtolower($validated['jabatan']) . '@rs.com',
            'password' => Hash::make('password'),
        ]);

        return response()->json([
            'message' => 'Role berhasil dibuat.',
            'pegawai' => $pegawai
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return Pegawai::findOrFail($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $pegawai = Pegawai::findOrFail($id);

        $validated = $request->validate([
            'jabatan' => 'sometimes|required|string|max:50',
            'nama' => 'sometimes|required|string|max:100',
            'nip' => 'sometimes|required|string|max:20',
            'no_hp' => 'sometimes|required|string|max:15',
            'email' => 'sometimes|required|string|email|max:100',
        ]);

        $pegawai->update($validated);

        return response()->json([
            'message' => 'Role berhasil diupdate.',
            'pegawai' => $pegawai
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $pegawai = Pegawai::findOrFail($id);
        $pegawai->delete();

        return response()->json([
            'message' => 'Role berhasil dihapus.'
        ]);
    }
}
