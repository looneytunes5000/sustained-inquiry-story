<?php
declare(strict_types=1);

/** Fake trainees so the dashboard looks alive in the demo. Real use: set
    seed_enabled=false in config.php. Deterministic wrong answers alternate
    so aggregate percentages look believable. */
function seed_fake_trainees(PDO $pdo): int {
    // name, subject, [q1,q2,q3 first-attempt correct], completed sections,
    // S1 reflection, module topic, module problem, module entry event
    $people = [
        ['Alex Chan', 'Engineering', ['B', 'B', 'B'], [1, 2, 4, 6],
         'I noticed Scenario A gives answers first, Scenario B lets students find them.',
         'CAD/CAM Systems', 'Students see wasted material in our workshop scraps',
         'Show failed 3D prints from past student projects'],
        ['Priscilla Wong', 'Business', ['B', 'B', 'B'], [1, 2, 4, 6],
         'In B the teacher responds to student questions instead of delivering content.',
         'Principles of Marketing', 'A local café near campus is losing customers to a new chain',
         'Invite the café owner to speak about their falling sales'],
        ['Jason Lee', 'Information Technology', ['B', 'A', 'B'], [1, 2, 4],
         'Sustained inquiry keeps returning to new questions; one-off research stops at the report.',
         'Web Application Development', 'Student data was exposed in a phishing incident last year',
         'A sanitised real breach case study with the actual emails'],
        ['Michelle Leung', 'Health Sciences', ['B', 'B', 'B'], [1, 2, 4, 6],
         'The cycle matters more than the topic — without new questions it is just research.',
         'Anatomy and Physiology', 'Many elderly patients stop taking medication correctly',
         'An anonymised case study of a patient with hypertension'],
        ['Ken Ho', 'Design', ['B', 'B', 'A'], [1, 2],
         'B creates curiosity before knowledge; A creates compliance.',
         'Product Design Studio', 'Campus wayfinding confuses first-time visitors',
         'Film a lost visitor trying to find Room 312'],
        ['Fiona Cheung', 'Hospitality', ['B', 'B', 'B'], [1, 4, 6],
         'Testing reveals gaps that restart inquiry — that is the sustaining part.',
         'Front Office Operations', 'Guest check-in queues peak at 3pm daily',
         'Real complaint data from our training hotel'],
        ['Marco Ng', 'Engineering', ['A', 'B', 'B'], [1, 2, 4, 6],
         'Duration is irrelevant; the question cycle is the point.',
         'Electrical Installations', 'Frequent circuit-breaker trips in older campus buildings',
         'A site visit to the campus main switch room'],
        ['Ivy Tam', 'Business', ['B', 'B', 'B'], [2, 4, 6],
         'Open questions tied to real problems sustain investigation.',
         'Business Communication', 'Graduates struggle with workplace email tone',
         'Show an anonymised confusing workplace email thread'],
        ['Samuel Yip', 'Information Technology', ['B', 'B', 'B'], [1, 2, 4, 6],
         'The teacher designs the environment, not the answer.',
         'Database Systems', 'Our class register system has duplicate records',
         'Demo the broken duplicate-entry flow live'],
        ['Cathy Lau', 'Health Sciences', ['B', 'B', 'A'], [1, 6],
         'Scenario B repeats the cycle — A ends at submission.',
         'Nutrition and Dietetics', 'Students skip breakfast before practicals',
         'A quick anonymous poll of the class eating habits'],
        ['Derek Lam', 'Design', ['B', 'B', 'B'], [1, 2, 4, 6],
         'New questions emerging from testing is what makes it sustained.',
         'Visual Communication', 'Posters around campus are ignored by students',
         'Count how many students look at a poster in 10 minutes'],
        ['Wendy Chiu', 'Hospitality', ['B', 'A', 'B'], [1, 2, 4, 6],
         'Curiosity first, content second — that ordering changes everything.',
         'Food and Beverage Services', 'High food waste in the training restaurant',
         'Show the previous day’s food-waste bin to the class'],
    ];

    // Deterministic wrong options: Q1 alternates A/C, Q2 uses A, Q3 uses C.
    $wrongFor = static function (int $qid, int $personIdx): string {
        return match ($qid) {
            1 => $personIdx % 2 === 0 ? 'A' : 'C',
            2 => 'A',
            default => 'C',
        };
    };

    $inserted = 0;
    $idx = 0;
    foreach ($people as [$name, $subject, $quiz, $done, $s1, $topic, $problem, $entry]) {
        $email = strtolower(str_replace(' ', '.', $name)) . '@example.com';
        if (find_user($pdo, $email) !== null) {
            $idx++;
            continue;
        }
        $pdo->prepare('INSERT INTO users (name, email, subject_area) VALUES (?,?,?)')
            ->execute([$name, $email, $subject]);
        $uid = (int) $pdo->lastInsertId();

        upsert_response($pdo, $uid, 1, 'reflection_video', $s1);
        upsert_response($pdo, $uid, 6, 'module_topic', $topic);
        upsert_response($pdo, $uid, 6, 'module_problem', $problem);
        upsert_response($pdo, $uid, 6, 'module_entry_event', $entry);

        foreach ([1, 2, 3] as $i => $qid) {
            $correct = $quiz[$i] === 'B';
            $opt = $correct ? 'B' : $wrongFor($qid, $idx);
            $pdo->prepare(
                'INSERT INTO quiz_answers (user_id, question_id, selected_option, is_correct) VALUES (?,?,?,?)'
            )->execute([$uid, $qid, $opt, $correct ? 1 : 0]);
        }
        foreach ($done as $sec) {
            touch_progress($pdo, $uid, $sec, 'completed');
        }
        $inserted++;
        $idx++;
    }
    return $inserted;
}
