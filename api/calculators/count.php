<?php
require_once __DIR__ . '/../../config/db.php';

header('Content-Type: application/json');

$stmt = $pdo->query("SELECT COUNT(*) AS total FROM calculators");
$row = $stmt->fetch(PDO::FETCH_ASSOC);

echo json_encode(['success' => true, 'total' => (int) $row['total']]);