<?php
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../config/mail.php';
require_once __DIR__ . '/../../vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Geçersiz istek.']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');

if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Geçerli bir e-posta girin.']);
    exit;
}

// Kullanıcı bulunsun ya da bulunmasın, cevap her zaman aynıdır (email enumeration önlemi).
$genericResponse = [
    'success' => true,
    'message' => 'Eğer bu e-posta sistemde kayıtlıysa, şifre sıfırlama bağlantısı gönderildi.',
];

try {
    $stmt = $pdo->prepare('SELECT id, username, email FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user) {
        echo json_encode($genericResponse);
        exit;
    }

    // Bu kullanıcı için eski, kullanılmamış token'ları geçersiz kıl.
    $invalidate = $pdo->prepare('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0');
    $invalidate->execute([$user['id']]);

    $token = bin2hex(random_bytes(32));
    $tokenHash = hash('sha256', $token);

    // expires_at hesaplaması MySQL'de yapılır (NOW() ile aynı saat kaynağı, PHP timezone farkı riskini önler)
    $insert = $pdo->prepare('INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))');
    $insert->execute([$user['id'], $tokenHash]);

    $mailConfig = require __DIR__ . '/../../config/mail.php';
    $resetLink = rtrim($mailConfig['app_url'], '/') . '/sifre-sifirla?token=' . $token;

    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host = $mailConfig['host'];
        $mail->SMTPAuth = true;
        $mail->Username = $mailConfig['username'];
        $mail->Password = str_replace(' ', '', $mailConfig['password']);
        $mail->SMTPSecure = 'tls';
        $mail->Port = $mailConfig['port'];
        $mail->CharSet = 'UTF-8';

        $mail->setFrom($mailConfig['from_email'], $mailConfig['from_name']);
        $mail->addAddress($user['email'], $user['username']);

        $mail->isHTML(true);
        $mail->Subject = 'Şifre Sıfırlama - Hesaplayıcım';
        $mail->Body = '
            <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
                <h2 style="color:#0a0a0f;">Şifre Sıfırlama</h2>
                <p>Merhaba ' . htmlspecialchars($user['username']) . ',</p>
                <p>Hesaplayıcım hesabınız için bir şifre sıfırlama talebi aldık. Aşağıdaki bağlantıya tıklayarak yeni bir şifre belirleyebilirsiniz. Bu bağlantı 1 saat içinde geçerliliğini yitirecektir.</p>
                <p style="margin: 24px 0;">
                    <a href="' . $resetLink . '" style="background:#ff5c35;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">Şifremi Sıfırla</a>
                </p>
                <p>Bu talebi siz oluşturmadıysanız bu e-postayı görmezden gelebilirsiniz.</p>
            </div>
        ';
        $mail->AltBody = "Şifre sıfırlama bağlantınız: $resetLink (1 saat geçerlidir)";

        $mail->send();
    } catch (Exception $e) {
        error_log('PHPMailer hatası: ' . $mail->ErrorInfo);
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'E-posta gönderilemedi, lütfen daha sonra tekrar deneyin.']);
        exit;
    }

    echo json_encode($genericResponse);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Bir hata oluştu.']);
}