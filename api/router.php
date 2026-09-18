<?php
// Router script for the PHP built-in server. Serves the API, the built SPA
// (app/dist), and falls back to index.html — the whole demo on one port:
//   php -S 127.0.0.1:8090 api/router.php
$path = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
if (str_starts_with($path, '/api')) {
    require __DIR__ . '/index.php';
    return true;
}
$static = __DIR__ . '/../app/dist' . $path;
if ($path !== '/' && is_file($static)) {
    return false; // let the built-in server serve the real file
}
require __DIR__ . '/../app/dist/index.html'; // SPA fallback
