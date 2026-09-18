<?php
declare(strict_types=1);
require __DIR__ . '/config.php';

function db(): PDO {
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }
    global $CONFIG;
    $c = $CONFIG['db'];
    $isMysql = str_starts_with($c['dsn'], 'mysql:');
    if (!$isMysql) {
        // SQLite cannot create a file in a missing directory — ensure it exists first.
        $dir = __DIR__ . '/data';
        if (!is_dir($dir)) {
            mkdir($dir, 0777, true);
        }
    }
    $pdo = new PDO($c['dsn'], $c['user'], $c['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    // Idempotent bootstrap: CREATE TABLE IF NOT EXISTS in both dialects.
    $schema = __DIR__ . ($isMysql ? '/schema.mysql.sql' : '/schema.sqlite.sql');
    $pdo->exec((string) file_get_contents($schema));
    return $pdo;
}

function db_dialect(): string {
    global $CONFIG;
    return str_starts_with($CONFIG['db']['dsn'], 'mysql:') ? 'mysql' : 'sqlite';
}
