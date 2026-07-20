<?php
require_once __DIR__ . '/../../config/session.php';
require_once __DIR__ . '/../../config/db.php';

header('Content-Type: application/json');

if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Giriş yapmanız gerekiyor.']);
    exit;
}

$stmt = $pdo->prepare("
    SELECT id, title, slug, description, category, result_label, result_type, created_at
    FROM calculators
    WHERE user_id = ?
    ORDER BY created_at DESC
");
$stmt->execute([$_SESSION['user_id']]);
$calculators = $stmt->fetchAll();

echo json_encode(['success' => true, 'calculators' => $calculators]);