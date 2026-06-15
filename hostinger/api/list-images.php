<?php
$UPLOAD_TOKEN = 'token_RdttLwA7pEt7mF4s2R7lOhRrRdDU89bE';

// ---------- CORS ----------
$allowedOriginPatterns = [
    '#^https://sitarewargi\.com$#',
    '#^https://www\.sitarewargi\.com$#',
    '#^https://.*\.lovable\.app$#',
    '#^https://.*\.lovableproject\.com$#',
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
foreach ($allowedOriginPatterns as $pattern) {
    if (preg_match($pattern, $origin)) {
        header("Access-Control-Allow-Origin: $origin");
        header('Vary: Origin');
        break;
    }
}
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Upload-Token');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ---------- Auth ----------
$providedToken = $_SERVER['HTTP_X_UPLOAD_TOKEN'] ?? '';
if (!hash_equals($UPLOAD_TOKEN, $providedToken)) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit;
}

// ---------- List ----------
$dir = __DIR__ . '/../assets/products';
if (!is_dir($dir)) {
    echo json_encode(['success' => true, 'images' => []]);
    exit;
}

$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'] ?? 'cdn.sitarewargi.com';
$base = "$scheme://$host/assets/products";

$files = [];
foreach (scandir($dir) as $f) {
    if ($f === '.' || $f === '..') continue;
    if (!preg_match('/\.(jpe?g|png|webp)$/i', $f)) continue;
    $path = "$dir/$f";
    $files[] = [
        'filename' => $f,
        'url' => "$base/$f",
        'size' => filesize($path),
        'mtime' => filemtime($path),
    ];
}

// newest first
usort($files, fn($a, $b) => $b['mtime'] - $a['mtime']);

echo json_encode(['success' => true, 'images' => $files]);
