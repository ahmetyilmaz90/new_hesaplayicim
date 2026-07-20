<?php
require_once __DIR__ . '/../../config/session.php';
require_once __DIR__ . '/../../config/db.php';

header('Content-Type: application/json');

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if (!$id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Geçersiz ID.']);
    exit;
}

$stmt = $pdo->prepare("
    SELECT c.*, u.username
    FROM calculators c
    LEFT JOIN users u ON u.id = c.user_id
    WHERE c.id = ?
");
$stmt->execute([$id]);
$calc = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$calc) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Hesap makinesi bulunamadı.']);
    exit;
}

$calc['inputs'] = json_decode($calc['inputs'], true);

// Eski kayıtlarda result_type/result_label boş olabilir, varsayılan değer ver
$calc['result_label'] = $calc['result_label'] ?? 'Sonuç';
$calc['result_type']  = $calc['result_type'] ?? 'normal';

// Eski kayıtlarda meta_title/meta_description boş olabilir, başlık/açıklamadan üret
$calc['meta_title'] = $calc['meta_title'] ?: ($calc['title'] . ' Hesapla | Hesaplayıcım');
$calc['meta_description'] = $calc['meta_description'] ?: $calc['description'];

echo json_encode(['success' => true, 'calculator' => $calc]);