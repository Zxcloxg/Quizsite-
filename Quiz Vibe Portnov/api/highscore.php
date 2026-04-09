<?php
/**
 * Highscore API — PHP + SQLite
 * Endpoints:
 *   GET  /api/highscore.php          — all scores (aggregated by nick)
 *   GET  /api/highscore.php?cat=web  — scores for category
 *   POST /api/highscore.php          — save new score (JSON body)
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Database setup
$dbFile = __DIR__ . '/highscore.db';
$db = new SQLite3($dbFile);
$db->exec('CREATE TABLE IF NOT EXISTS scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nick TEXT NOT NULL,
    category TEXT NOT NULL,
    score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    percent INTEGER NOT NULL,
    date TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)');

// POST — save new score
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!$input || empty($input['nick']) || empty($input['category'])
        || !isset($input['score']) || !isset($input['total']) || !isset($input['percent'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing fields: nick, category, score, total, percent']);
        exit;
    }

    $nick     = substr(strip_tags(trim($input['nick'])), 0, 16);
    $category = substr(strip_tags(trim($input['category'])), 0, 20);
    $score    = intval($input['score']);
    $total    = intval($input['total']);
    $percent  = intval($input['percent']);
    $date     = date('d.m.Y');

    $stmt = $db->prepare('INSERT INTO scores (nick, category, score, total, percent, date) VALUES (:nick, :cat, :score, :total, :pct, :date)');
    $stmt->bindValue(':nick', $nick, SQLITE3_TEXT);
    $stmt->bindValue(':cat', $category, SQLITE3_TEXT);
    $stmt->bindValue(':score', $score, SQLITE3_INTEGER);
    $stmt->bindValue(':total', $total, SQLITE3_INTEGER);
    $stmt->bindValue(':pct', $percent, SQLITE3_INTEGER);
    $stmt->bindValue(':date', $date, SQLITE3_TEXT);
    $stmt->execute();

    echo json_encode(['success' => true, 'id' => $db->lastInsertRowID()]);
    exit;
}

// GET — retrieve scores (aggregated by nick)
$catFilter = isset($_GET['cat']) ? trim($_GET['cat']) : null;

if ($catFilter) {
    $stmt = $db->prepare('SELECT nick, SUM(score) as score, SUM(total) as total, COUNT(*) as games FROM scores WHERE category = :cat GROUP BY nick ORDER BY score DESC LIMIT 20');
    $stmt->bindValue(':cat', $catFilter, SQLITE3_TEXT);
} else {
    $stmt = $db->prepare('SELECT nick, SUM(score) as score, SUM(total) as total, COUNT(*) as games FROM scores GROUP BY nick ORDER BY score DESC LIMIT 20');
}

$result = $stmt->execute();
$rows = [];
while ($row = $result->fetchArray(SQLITE3_ASSOC)) {
    $row['percent'] = $row['total'] > 0 ? round(($row['score'] / $row['total']) * 100) : 0;
    $rows[] = $row;
}

echo json_encode($rows);
