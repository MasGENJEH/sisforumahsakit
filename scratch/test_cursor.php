<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

// Page 1
$page1 = App\Models\Dokter::latest()->cursorPaginate(5);
echo "Page 1 count: " . count($page1->items()) . "\n";
$nextCursor = $page1->nextCursor()?->encode();
echo "Next Cursor: " . $nextCursor . "\n";

// Page 2
request()->merge(['cursor' => $nextCursor]);
$page2 = App\Models\Dokter::latest()->cursorPaginate(5);
echo "Page 2 count: " . count($page2->items()) . "\n";
foreach($page2->items() as $item) {
    echo "ID: " . $item->id . " - Created: " . $item->created_at . "\n";
}
