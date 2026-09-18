<?php
declare(strict_types=1);

// Single source of truth for demo-configurable values.
// The frontend fetches these via GET /api/config — never hardcode them in components.

// On the VTC server switch to MySQL, e.g.:
// 'mysql:host=localhost;dbname=pbl_prep;charset=utf8mb4', 'user', 'pass'
$CONFIG = [
    'db' => ['dsn' => 'sqlite:' . __DIR__ . '/data/app.db', 'user' => null, 'pass' => null],

    'admin_password' => 'clt-pbl-2026',   // CHANGE before go-live
    'seed_enabled'   => true,             // demo only; set false for a real cohort

    'session' => [
        'title'    => 'Sustained Inquiry: Pre-Session Prep',
        'date'     => 'TBC',   // e.g. 'Friday 14 November 2026'
        'time'     => 'TBC',
        'venue'    => 'TBC',
        'deadline' => 'TBC',   // shown as "Complete this before …"
    ],
    'video' => [
        // While disabled, S1 shows the two written scenarios from spec Appendix A
        // instead — no placeholder video, and the reflection always has something
        // real to respond to. Set enabled=true + url + captions_url to swap in the clip.
        'enabled'      => false,
        'url'          => '',
        'captions_url' => '',
    ],
];
