<?php
require_once __DIR__ . '/../../config/session.php';
require_once __DIR__ . '/../../config/db.php';

header('Content-Type: application/json');

if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Giriş yapmanız gerekiyor.']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Geçersiz istek.']);
    exit;
}

$body = json_decode(file_get_contents('php://input'), true);
$calculator_id = $body['calculator_id'] ?? null;

if (!$calculator_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Hesaplayıcı ID gerekli.']);
    exit;
}

$stmt = $pdo->prepare("DELETE FROM saved_calculators WHERE user_id = ? AND calculator_id = ?");
$stmt->execute([$_SESSION['user_id'], $calculator_id]);

echo json_encode(['success' => true]);