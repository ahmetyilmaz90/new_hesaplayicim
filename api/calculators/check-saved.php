<?php
require_once __DIR__ . '/../../config/session.php';
require_once __DIR__ . '/../../config/db.php';

header('Content-Type: application/json');

if (empty($_SESSION['user_id'])) {
    echo json_encode(['success' => true, 'saved' => false]);
    exit;
}

$calculator_id = $_GET['calculator_id'] ?? null;

if (!$calculator_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Hesaplayıcı ID gerekli.']);
    exit;
}

$stmt = $pdo->prepare("SELECT 1 FROM saved_calculators WHERE user_id = ? AND calculator_id = ?");
$stmt->execute([$_SESSION['user_id'], $calculator_id]);

echo json_encode(['success' => true, 'saved' => (bool) $stmt->fetch()]);