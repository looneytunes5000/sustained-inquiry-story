<?php
declare(strict_types=1);
require_once __DIR__ . '/state.php';

function admin_overview(PDO $pdo): array {
    $users = $pdo->query(
        'SELECT u.name, u.email, u.subject_area, u.last_active_at,
                COALESCE(SUM(p.completed), 0) AS completed_count
         FROM users u LEFT JOIN progress p ON p.user_id = u.id
         GROUP BY u.id, u.name, u.email, u.subject_area, u.last_active_at
         ORDER BY u.name'
    )->fetchAll();
    foreach ($users as &$u) {
        $u['completed_count'] = (int) $u['completed_count'];
    }
    unset($u);

    // First-attempt correctness per user per question (spec: formative aggregate).
    $quiz = $pdo->query(
        'SELECT question_id, COUNT(*) AS total,
                SUM(is_correct) AS correct
         FROM quiz_answers
         WHERE id IN (SELECT MIN(id) FROM quiz_answers GROUP BY user_id, question_id)
         GROUP BY question_id ORDER BY question_id'
    )->fetchAll();
    foreach ($quiz as &$q) {
        $q['question_id'] = (int) $q['question_id'];
        $q['total'] = (int) $q['total'];
        $q['correct'] = (int) $q['correct'];
        $q['pct'] = $q['total'] > 0 ? (int) round($q['correct'] * 100 / $q['total']) : 0;
    }
    unset($q);

    return ['ok' => true, 'users' => $users, 'quiz' => $quiz];
}

function admin_responses(PDO $pdo): array {
    $rows = $pdo->query(
        'SELECT u.name, u.email, u.subject_area, r.section_id, r.field_name, r.value, r.updated_at
         FROM responses r JOIN users u ON u.id = r.user_id
         ORDER BY u.name, r.section_id, r.field_name'
    )->fetchAll();
    return ['ok' => true, 'rows' => $rows];
}

function admin_csv(PDO $pdo): void {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="pbl-prep-responses.csv"');
    echo "\xEF\xBB\xBF"; // UTF-8 BOM so Excel (HK locale) opens it cleanly
    $out = fopen('php://output', 'w');
    fputcsv($out, ['name', 'email', 'subject_area', 'section_id', 'field_name', 'value', 'updated_at']);
    foreach (admin_responses($pdo)['rows'] as $r) {
        fputcsv($out, array_values($r));
    }
    fclose($out);
    exit;
}

function admin_seed(PDO $pdo): array {
    global $CONFIG;
    if (!$CONFIG['seed_enabled']) {
        return ['ok' => true, 'inserted' => 0];
    }
    $count = (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
    if ($count >= 13) {
        return ['ok' => true, 'inserted' => 0]; // don't double-seed
    }
    require __DIR__ . '/../seed.php';
    return ['ok' => true, 'inserted' => seed_fake_trainees($pdo)];
}
