<?php
/**
 * Proxy for vogtserver.de REST API
 * Avoids CORS issues by proxying requests through the same origin.
 *
 * Usage:
 *   GET  ?action=quizzes&page=0&size=50  → fetch quiz list
 *   POST ?action=solve&id=123            → submit answer for quiz #123
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$API_BASE = 'https://vogtserver.de:8888/api';
$AUTH     = 'Basic ' . base64_encode('it1@htw-dresden.de:VLIT1');

$action = isset($_GET['action']) ? $_GET['action'] : '';

if ($action === 'quizzes') {
    $page = isset($_GET['page']) ? intval($_GET['page']) : 0;
    $size = isset($_GET['size']) ? intval($_GET['size']) : 50;

    $url = $API_BASE . '/quizzes?page=' . $page . '&size=' . $size;

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Accept: application/json',
        'Authorization: ' . $AUTH
    ]);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error    = curl_error($ch);
    curl_close($ch);

    if ($response === false) {
        http_response_code(502);
        echo json_encode(['error' => 'API unreachable', 'detail' => $error]);
        exit;
    }

    http_response_code($httpCode);
    echo $response;
    exit;
}

if ($action === 'solve') {
    $quizId = isset($_GET['id']) ? intval($_GET['id']) : 0;
    if ($quizId <= 0) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing or invalid quiz id']);
        exit;
    }

    $url = $API_BASE . '/quizzes/' . $quizId . '/solve';

    // Read POST body — model.js sends {"answer": [idx]}, convert to [idx] for the API
    $input = file_get_contents('php://input');
    $decoded = json_decode($input, true);
    if (is_array($decoded) && isset($decoded['answer'])) {
        $body = json_encode($decoded['answer']);
    } else {
        $body = $input;
    }

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Accept: application/json',
        'Authorization: ' . $AUTH
    ]);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error    = curl_error($ch);
    curl_close($ch);

    if ($response === false) {
        http_response_code(502);
        echo json_encode(['error' => 'API unreachable', 'detail' => $error]);
        exit;
    }

    http_response_code($httpCode);
    echo $response;
    exit;
}

http_response_code(400);
echo json_encode(['error' => 'Unknown action. Use ?action=quizzes or ?action=solve&id=N']);
