<?php
declare(strict_types=1);

function find_user(PDO $pdo, string $email): ?array {
    $st = $pdo->prepare('SELECT * FROM users WHERE email = ?');
    $st->execute([$email]);
    $row = $st->fetch();
    return $row === false ? null : $row;
}

function full_state(PDO $pdo, array $user): array {
    $st = $pdo->prepare('SELECT section_id, field_name, value FROM responses WHERE user_id = ?');
    $st->execute([$user['id']]);
    $responses = [];
    foreach ($st->fetchAll() as $r) {
        $responses[(string) $r['section_id']][$r['field_name']] = (string) $r['value'];
    }

    $st = $pdo->prepare(
        'SELECT question_id, selected_option, is_correct, id FROM quiz_answers
         WHERE user_id = ? ORDER BY id'
    );
    $st->execute([$user['id']]);
    $quiz = [];
    foreach ($st->fetchAll() as $q) {
        $qid = (string) $q['question_id'];
        if (!isset($quiz[$qid])) {
            // first attempt's correctness is what the dashboard aggregates
            $quiz[$qid] = [
                'selected_option' => $q['selected_option'],
                'is_correct' => (bool) $q['is_correct'],
                'attempts' => 0,
            ];
        }
        $quiz[$qid]['attempts']++;
    }

    $st = $pdo->prepare('SELECT section_id, started_at, completed FROM progress WHERE user_id = ?');
    $st->execute([$user['id']]);
    $progress = [];
    foreach ($st->fetchAll() as $p) {
        $progress[(string) $p['section_id']] = [
            'started' => $p['started_at'] !== null,
            'completed' => (bool) $p['completed'],
        ];
    }

    return [
        'user' => [
            'name' => $user['name'],
            'email' => $user['email'],
            'subject_area' => (string) $user['subject_area'],
        ],
        'progress' => $progress,
        'responses' => $responses,
        'quiz' => $quiz,
    ];
}

/** Portable upsert: UPDATE first, INSERT if nothing matched (no dialect-specific syntax). */
function upsert_response(PDO $pdo, int $userId, int $sectionId, string $field, string $value): void {
    $st = $pdo->prepare(
        'UPDATE responses SET value = ?, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = ? AND section_id = ? AND field_name = ?'
    );
    $st->execute([$value, $userId, $sectionId, $field]);
    if ($st->rowCount() === 0) {
        $st = $pdo->prepare(
            'INSERT INTO responses (user_id, section_id, field_name, value) VALUES (?,?,?,?)'
        );
        $st->execute([$userId, $sectionId, $field, $value]);
    }
}

function touch_progress(PDO $pdo, int $userId, int $sectionId, string $event): void {
    $now = gmdate('Y-m-d H:i:s');
    $st = $pdo->prepare('SELECT started_at FROM progress WHERE user_id = ? AND section_id = ?');
    $st->execute([$userId, $sectionId]);
    $row = $st->fetch();
    if ($row === false) {
        $pdo->prepare(
            'INSERT INTO progress (user_id, section_id, started_at, completed) VALUES (?,?,?,0)'
        )->execute([$userId, $sectionId, $now]);
    }
    if ($event === 'completed') {
        $pdo->prepare(
            'UPDATE progress SET completed = 1, completed_at = ?,
                started_at = COALESCE(started_at, ?)
             WHERE user_id = ? AND section_id = ?'
        )->execute([$now, $now, $userId, $sectionId]);
    }
}
