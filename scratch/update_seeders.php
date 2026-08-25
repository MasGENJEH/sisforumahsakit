<?php

$dir = __DIR__ . '/../database/seeders/';
$files = glob($dir . '*Seeder.php');

foreach ($files as $file) {
    $name = basename($file);
    if (in_array($name, ['DatabaseSeeder.php', 'RoleSeeder.php'])) continue;

    $content = file_get_contents($file);
    $original = $content;

    // files using $data
    if (strpos($content, 'insert($data)') !== false) {
        $loop = "foreach (\$data as &\$row) {\n                \$row['created_at'] = '2026-01-01 00:00:00';\n                \$row['updated_at'] = '2026-01-01 00:00:00';\n            }\n            DB::table";
        $content = str_replace('DB::table', $loop, $content);
        // Ensure we only replace the FIRST DB::table or specific one
        // Wait, better to just use preg_replace
        $content = preg_replace('/DB::table\((.*?)\)->insert\(\$data\);/', "foreach (\$data as &\$row) {\n                \$row['created_at'] = '2026-01-01 00:00:00';\n                \$row['updated_at'] = '2026-01-01 00:00:00';\n            }\n            DB::table($1)->insert(\$data);", $original);
    } 
    // files using insert([ [...] ])
    else if (strpos($content, 'insert([') !== false) {
        // match any ], or ]); at the end of the array definition
        $content = preg_replace('/(\s*)\](,|\s*\]\);)/', ", 'created_at' => '2026-01-01 00:00:00', 'updated_at' => '2026-01-01 00:00:00'$1]$2", $content);
        // Fix double commas if any
        $content = str_replace(", ,", ",", $content);
    }

    if ($content !== $original) {
        file_put_contents($file, $content);
        echo "Updated $name\n";
    }
}

