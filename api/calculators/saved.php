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
    SELECT c.id, c.title, c.slug, c.description, c.category, c.result_label, c.result_type, c.created_at, sc.saved_at
    FROM saved_calculators sc
    JOIN calculators c ON c.id = sc.calculator_id
    WHERE sc.user_id = ?
    ORDER BY sc.saved_at DESC
");
$stmt->execute([$_SESSION['user_id']]);
$calculators = $stmt->fetchAll();

echo json_encode(['success' => true, 'calculators' => $calculators]);