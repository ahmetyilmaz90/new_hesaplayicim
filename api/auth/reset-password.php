<?php
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Geçersiz istek.']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$token = trim($data['token'] ?? '');
$password = $data['password'] ?? '';

if ($token === '' || $password === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Tüm alanları doldurun.']);
    exit;
}

if (strlen($password) < 6) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Şifre en az 6 karakter olmalı.']);
    exit;
}

$tokenHash = hash('sha256', $token);

try {
    $stmt = $pdo->prepare(
        'SELECT id, user_id FROM password_resets
         WHERE token_hash = ? AND used = 0 AND expires_at > NOW()
         LIMIT 1'
    );
    $stmt->execute([$tokenHash]);
    $reset = $stmt->fetch();

    if (!$reset) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Bağlantının süresi dolmuş veya geçersiz. Yeni bir sıfırlama talebi oluşturun.']);
        exit;
    }

    $pdo->beginTransaction();

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    $updateUser = $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
    $updateUser->execute([$passwordHash, $reset['user_id']]);

    $markUsed = $pdo->prepare('UPDATE password_resets SET used = 1 WHERE id = ?');
    $markUsed->execute([$reset['id']]);

    $pdo->commit();

    echo json_encode(['success' => true, 'message' => 'Şifreniz başarıyla güncellendi.']);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Şifre güncellenirken hata oluştu.']);
}