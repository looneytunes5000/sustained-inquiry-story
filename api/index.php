<?php
declare(strict_types=1);
require __DIR__ . '/db.php';
require __DIR__ . '/lib/state.php';
require __DIR__ . '/lib/admin.php';

function json_out(array $data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function body(): array {
    $raw = file_get_contents('php://input');
    $b = json_decode($raw === false ? '' : $raw, true);
    return is_array($b) ? $b : [];
}

function require_fields(array $b, array $fields): void {
    foreach ($fields as $f) {
        if (!isset($b[$f]) || $b[$f] === '') {
            json_out(['ok' => false, 'error' => "Missing field: $f"], 422);
        }
    }
}

$path = rtrim((string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH), '/');
if (str_starts_with($path, '/api')) {
    $path = substr($path, 4);
}
$path = $path === '' ? '/' : $path;
$method = $_SERVER['REQUEST_METHOD'];
$pdo = db();

match (true) {
    $path === '/health' && $method === 'GET'
        => json_out(['ok' => true, 'dialect' => db_dialect()]),

    $path === '/config' && $method === 'GET'
        => json_out(['ok' => true, 'config' => [
            'session' => $CONFIG['session'],
            'video' => $CONFIG['video'], // enabled + url + captions_url (S1 swaps its stub when enabled)
            'seed_enabled' => $CONFIG['seed_enabled'],
        ]]),

    // Find-or-create by email → same email resumes progress (spec §4-S0).
    $path === '/entry' && $method === 'POST' => (function () use ($pdo) {
        $b = body();
        require_fields($b, ['name', 'email']);
        $email = strtolower(trim((string) $b['email']));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            json_out(['ok' => false, 'error' => 'Invalid email'], 422);
        }
        $user = find_user($pdo, $email);
        if ($user === null) {
            $st = $pdo->prepare('INSERT INTO users (name, email, subject_area) VALUES (?,?,?)');
            $st->execute([trim((string) $b['name']), $email, trim((string) ($b['subject_area'] ?? ''))]);
            $user = find_user($pdo, $email);
        } else {
            // Returning trainee: refresh self-declared fields (self-heals typos).
            $st = $pdo->prepare('UPDATE users SET name = ?, subject_area = ? WHERE id = ?');
            $st->execute([trim((string) $b['name']), trim((string) ($b['subject_area'] ?? $user['subject_area'])), $user['id']]);
            $user = find_user($pdo, $email);
        }
        $pdo->prepare('UPDATE users SET last_active_at = CURRENT_TIMESTAMP WHERE id = ?')
            ->execute([$user['id']]);
        json_out(['ok' => true, 'state' => full_state($pdo, $user)]);
    })(),

    $path === '/state' && $method === 'GET' => (function () use ($pdo) {
        $email = strtolower(trim((string) ($_GET['email'] ?? '')));
        $user = $email !== '' ? find_user($pdo, $email) : null;
        if ($user === null) {
            json_out(['ok' => false, 'error' => 'Unknown user'], 404);
        }
        json_out(['ok' => true, 'state' => full_state($pdo, $user)]);
    })(),

    $path === '/response' && $method === 'PUT' => (function () use ($pdo) {
        $b = body();
        require_fields($b, ['email', 'section_id', 'field_name']);
        $user = find_user($pdo, strtolower(trim((string) $b['email'])));
        if ($user === null) {
            json_out(['ok' => false, 'error' => 'Unknown user'], 404);
        }
        upsert_response(
            $pdo,
            (int) $user['id'],
            (int) $b['section_id'],
            (string) $b['field_name'],
            (string) ($b['value'] ?? ''),
        );
        json_out(['ok' => true]);
    })(),

    $path === '/progress' && $method === 'POST' => (function () use ($pdo) {
        $b = body();
        require_fields($b, ['email', 'section_id', 'event']);
        if (!in_array($b['event'], ['started', 'completed'], true)) {
            json_out(['ok' => false, 'error' => 'Bad event'], 422);
        }
        $user = find_user($pdo, strtolower(trim((string) $b['email'])));
        if ($user === null) {
            json_out(['ok' => false, 'error' => 'Unknown user'], 404);
        }
        touch_progress($pdo, (int) $user['id'], (int) $b['section_id'], (string) $b['event']);
        json_out(['ok' => true]);
    })(),

    $path === '/quiz' && $method === 'POST' => (function () use ($pdo) {
        $b = body();
        require_fields($b, ['email', 'question_id', 'selected_option']);
        $user = find_user($pdo, strtolower(trim((string) $b['email'])));
        if ($user === null) {
            json_out(['ok' => false, 'error' => 'Unknown user'], 404);
        }
        $pdo->prepare(
            'INSERT INTO quiz_answers (user_id, question_id, selected_option, is_correct) VALUES (?,?,?,?)'
        )->execute([
            $user['id'],
            (int) $b['question_id'],
            (string) $b['selected_option'],
            !empty($b['is_correct']) ? 1 : 0,
        ]);
        json_out(['ok' => true]);
    })(),

    // Admin: every /admin/* call requires the shared password (spec §5, decision 5).
    str_starts_with($path, '/admin') => (function () use ($pdo, $path, $method, $CONFIG) {
        $pw = $_SERVER['HTTP_X_ADMIN_PASSWORD'] ?? ($_GET['p'] ?? '');
        if (!hash_equals($CONFIG['admin_password'], (string) $pw)) {
            json_out(['ok' => false, 'error' => 'Unauthorized'], 401);
        }
        match (true) {
            $path === '/admin/overview' && $method === 'GET'
                => json_out(admin_overview($pdo)),
            $path === '/admin/responses' && $method === 'GET'
                => json_out(admin_responses($pdo)),
            $path === '/admin/export.csv' && $method === 'GET'
                => admin_csv($pdo),
            $path === '/admin/seed' && $method === 'POST'
                => json_out(admin_seed($pdo)),
            default => json_out(['ok' => false, 'error' => 'Not found'], 404),
        };
    })(),

    default => json_out(['ok' => false, 'error' => 'Not found'], 404),
};
