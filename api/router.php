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
    // Serve the built asset ourselves rather than returning false: the built-in
    // server's docroot is the launch directory, which is not app/dist when the
    // demo is started from the repo root (php -S 127.0.0.1:8090 api/router.php).
    $types = [
        'js' => 'application/javascript', 'mjs' => 'application/javascript',
        'css' => 'text/css', 'woff2' => 'font/woff2', 'woff' => 'font/woff',
        'svg' => 'image/svg+xml', 'png' => 'image/png', 'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg', 'webp' => 'image/webp', 'ico' => 'image/x-icon',
        'json' => 'application/json', 'map' => 'application/json',
        'mp4' => 'video/mp4', 'mp3' => 'audio/mpeg', 'vtt' => 'text/vtt',
        'txt' => 'text/plain',
    ];
    $ext = strtolower(pathinfo($static, PATHINFO_EXTENSION));
    header('Content-Type: ' . ($types[$ext] ?? 'application/octet-stream'));
    header('Content-Length: ' . (string) filesize($static));
    readfile($static);
    return true;
}
require __DIR__ . '/../app/dist/index.html'; // SPA fallback
