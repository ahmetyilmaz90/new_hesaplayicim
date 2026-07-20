<?php
require_once __DIR__ . '/../../config/db.php';

header('Content-Type: application/xml; charset=utf-8');

$baseUrl = 'https://hesaplayicim.com';

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";

// Statik sayfalar
$staticPages = [
    ['loc' => '/', 'priority' => '1.0', 'changefreq' => 'weekly'],
    ['loc' => '/kesfet', 'priority' => '0.9', 'changefreq' => 'weekly'],
];

foreach ($staticPages as $page) {
    echo "  <url>\n";
    echo "    <loc>{$baseUrl}{$page['loc']}</loc>\n";
    echo "    <changefreq>{$page['changefreq']}</changefreq>\n";
    echo "    <priority>{$page['priority']}</priority>\n";
    echo "  </url>\n";
}

// Kalkulatörler
try {
    $stmt = $pdo->query("SELECT id, slug, created_at FROM calculators ORDER BY id ASC");
    $calculators = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($calculators as $calc) {
        $lastmod = date('Y-m-d', strtotime($calc['created_at']));
        $path = $calc['slug'] ? "{$calc['id']}-{$calc['slug']}" : $calc['id'];
        echo "  <url>\n";
        echo "    <loc>{$baseUrl}/araclar/{$path}</loc>\n";
        echo "    <lastmod>{$lastmod}</lastmod>\n";
        echo "    <changefreq>monthly</changefreq>\n";
        echo "    <priority>0.7</priority>\n";
        echo "  </url>\n";
    }
} catch (Exception $e) {
    // Hata durumunda statik sayfalarla devam et, sitemap kırılmasın
}

echo '</urlset>';