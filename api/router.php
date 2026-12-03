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
        'txt' => 'text/plain', 'html' => 'text/html; charset=utf-8',
    ];
    $ext = strtolower(pathinfo($static, PATHINFO_EXTENSION));
    $mime = $types[$ext] ?? 'application/octet-stream';
    $size = (int) filesize($static);

    // Byte-range support. Media elements cannot seek an MP3/MP4 served as a
    // plain 200 — the browser has no way to ask for the middle of the file, so
    // it restarts the track. Answers "Range: bytes=a-b" with 206.
    header('Accept-Ranges: bytes');
    $range = $_SERVER['HTTP_RANGE'] ?? '';
    if ($range !== '' && preg_match('/bytes=(\d*)-(\d*)/', $range, $m) === 1) {
        $start = $m[1] === '' ? 0 : (int) $m[1];
        $end = $m[2] === '' ? $size - 1 : (int) $m[2];
        if ($start > $end || $start >= $size) {
            http_response_code(416);
            header('Content-Range: bytes */' . (string) $size);
            return true;
        }
        $end = min($end, $size - 1);
        $length = $end - $start + 1;

        http_response_code(206);
        header('Content-Type: ' . $mime);
        header('Content-Range: bytes ' . $start . '-' . $end . '/' . (string) $size);
        header('Content-Length: ' . (string) $length);
        $fh = fopen($static, 'rb');
        if ($fh !== false) {
            fseek($fh, $start);
            $remaining = $length;
            while ($remaining > 0 && !feof($fh)) {
                $chunk = fread($fh, (int) min(8192, $remaining));
                if ($chunk === false || $chunk === '') {
                    break;
                }
                echo $chunk;
                $remaining -= strlen($chunk);
            }
            fclose($fh);
        }
        return true;
    }

    header('Content-Type: ' . $mime);
    header('Content-Length: ' . (string) $size);
    readfile($static);
    return true;
}
require __DIR__ . '/../app/dist/index.html'; // SPA fallback
