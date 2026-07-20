<?php
require_once __DIR__ . '/../../config/db.php';

header('Content-Type: application/json');

$category = trim($_GET['category'] ?? '');
$search   = trim($_GET['search'] ?? '');

$sql    = "SELECT c.id, c.title, c.slug, c.description, c.category, c.created_at, u.username
           FROM calculators c
           LEFT JOIN users u ON u.id = c.user_id
           WHERE 1=1";
$params = [];

if ($category) {
    $sql     .= " AND c.category = ?";
    $params[] = $category;
}

if ($search) {
    $sql     .= " AND (c.title LIKE ? OR c.description LIKE ?)";
    $params[] = "%$search%";
    $params[] = "%$search%";
}

$sql .= " ORDER BY c.created_at DESC";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$calculators = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(['success' => true, 'calculators' => $calculators]);