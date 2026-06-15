<?php
$UPLOAD_TOKEN = 'token_RdttLwA7pEt7mF4s2R7lOhRrRdDU89bE';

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
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Upload-Token');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

$providedToken = $_SERVER['HTTP_X_UPLOAD_TOKEN'] ?? '';
if (!hash_equals($UPLOAD_TOKEN, $providedToken)) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit;
}

$body = json_decode(file_get_contents('php://input'), true);
$filename = $body['filename'] ?? '';

if (!preg_match('/^[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp)$/i', $filename)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid filename']);
    exit;
}

$target = __DIR__ . '/../assets/products/' . basename($filename);

if (!file_exists($target)) {
    // Idempotent: if it's already gone, treat as success
    echo json_encode(['success' => true, 'note' => 'File did not exist']);
    exit;
}

if (!unlink($target)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Delete failed']);
    exit;
}

echo json_encode(['success' => true]);
