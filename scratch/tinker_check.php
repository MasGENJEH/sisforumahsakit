<?php

use App\Models\User;

require __DIR__ . '/../vendor/autoload.php';
$app = require __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

foreach (User::where('email', 'like', 'apoteker%@sisforumahsakit.com')->limit(4)->get() as $u) {
    echo json_encode([
        'id' => $u->id,
        'name' => $u->name,
        'nama' => $u->nama,
        'email' => $u->email,
        'role' => $u->role,
        'pegawai' => $u->pegawai?->toArray(),
        'dokter' => $u->dokter?->toArray(),
    ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n---\n";
}
