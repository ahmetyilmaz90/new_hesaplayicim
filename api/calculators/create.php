<?php
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/FormulaValidator.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Geçersiz istek.']);
    exit;
}

$body = json_decode(file_get_contents('php://input'), true);
if (!$body) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Geçersiz JSON.']);
    exit;
}

$title            = trim($body['title'] ?? '');
$description      = trim($body['description'] ?? '');
$category         = trim($body['category'] ?? '');
$formula          = trim($body['formula'] ?? '');
$inputs           = $body['inputs'] ?? [];
$result_label     = trim($body['result_label'] ?? 'Sonuç');
$result_type      = trim($body['result_type'] ?? 'normal');
$meta_title       = trim($body['meta_title'] ?? '');
$meta_description = trim($body['meta_description'] ?? '');

if (!in_array($result_type, ['normal', 'root'], true)) {
    $result_type = 'normal';
}

if (!$title) {
    echo json_encode(['success' => false, 'message' => 'Başlık gerekli.']);
    exit;
}
if (!$formula) {
    echo json_encode(['success' => false, 'message' => 'Formül gerekli.']);
    exit;
}
if (empty($inputs)) {
    echo json_encode(['success' => false, 'message' => 'En az bir input gerekli.']);
    exit;
}

$declaredVars = [];
foreach ($inputs as $inp) {
    if (empty($inp['label']) || empty($inp['variable'])) {
        echo json_encode(['success' => false, 'message' => 'Tüm input alanları dolu olmalı.']);
        exit;
    }
    if (!preg_match('/^[a-zA-Z_][a-zA-Z0-9_]*$/', $inp['variable'])) {
        echo json_encode(['success' => false, 'message' => 'Geçersiz değişken adı: ' . $inp['variable']]);
        exit;
    }
    $declaredVars[] = $inp['variable'];
}

// GÜVENLİK: Formül, sadece sayı/değişken/izin verilen fonksiyon/temel
// operatörlerden oluşan güvenli bir gramere uyuyor mu diye kontrol edilir.
// Bu kontrol frontend'de de yapılıyor (formulaSecurity.js), ama frontend
// atlanıp doğrudan bu endpoint'e istek atılabileceği için backend'de de
// aynı doğrulamayı tekrar yapıyoruz. Formül burada ÇALIŞTIRILMIYOR,
// sadece sözdizimi/whitelist kontrolü yapılıyor — gerçek hesaplama
// client-side'da evaluateFormula() ile gerçekleşiyor.
try {
    FormulaValidator::validate($formula, $declaredVars);
} catch (FormulaValidationException $e) {
    echo json_encode(['success' => false, 'message' => 'Formül geçersiz: ' . $e->getMessage()]);
    exit;
}

/**
 * Türkçe karakterleri düzleştirip URL-uyumlu slug üretir.
 */
function slugify(string $text): string
{
    $trMap = [
        'ı' => 'i', 'İ' => 'i', 'ş' => 's', 'Ş' => 's',
        'ğ' => 'g', 'Ğ' => 'g', 'ü' => 'u', 'Ü' => 'u',
        'ö' => 'o', 'Ö' => 'o', 'ç' => 'c', 'Ç' => 'c',
    ];
    $text = strtr($text, $trMap);
    $text = mb_strtolower($text, 'UTF-8');
    $text = preg_replace('/[^a-z0-9]+/', '-', $text);
    $text = trim($text, '-');

    return $text !== '' ? $text : 'hesaplayici';
}

/**
 * Slug DB'de zaten varsa sonuna -2, -3... ekleyerek benzersiz hale getirir.
 */
function uniqueSlug(PDO $pdo, string $baseSlug): string
{
    $slug = $baseSlug;
    $suffix = 2;

    $stmt = $pdo->prepare("SELECT COUNT(*) FROM calculators WHERE slug = ?");

    while (true) {
        $stmt->execute([$slug]);
        if ((int) $stmt->fetchColumn() === 0) {
            return $slug;
        }
        $slug = $baseSlug . '-' . $suffix;
        $suffix++;
    }
}

$slug = uniqueSlug($pdo, slugify($title));

// meta_title boşsa başlıktan otomatik üret, 60 karakteri geçerse kırp
if (!$meta_title) {
    $meta_title = $title . ' | Hesaplayıcım';
}
if (mb_strlen($meta_title, 'UTF-8') > 60) {
    $meta_title = mb_substr($meta_title, 0, 57, 'UTF-8') . '...';
}

// meta_description boşsa description'dan otomatik üret, 155 karakteri geçerse kırp
if (!$meta_description) {
    $meta_description = $description;
}
if (mb_strlen($meta_description, 'UTF-8') > 155) {
    $meta_description = mb_substr($meta_description, 0, 152, 'UTF-8') . '...';
}

$inputs_json = json_encode($inputs, JSON_UNESCAPED_UNICODE);

$stmt = $pdo->prepare("
    INSERT INTO calculators (title, meta_title, slug, description, meta_description, category, formula, inputs, result_label, result_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
");

$stmt->execute([$title, $meta_title, $slug, $description, $meta_description, $category, $formula, $inputs_json, $result_label, $result_type]);
$id = $pdo->lastInsertId();

echo json_encode(['success' => true, 'id' => $id, 'slug' => $slug]);