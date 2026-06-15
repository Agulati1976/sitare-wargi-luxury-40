<?php
$UPLOAD_TOKEN = 'token_RdttLwA7pEt7mF4s2R7lOhRrRdDU89bE';

// ---------- CORS (mirrors .htaccess, kept here for safety) ----------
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

// ---------- Auth ----------
$providedToken = $_SERVER['HTTP_X_UPLOAD_TOKEN'] ?? '';
if (!hash_equals($UPLOAD_TOKEN, $providedToken)) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit;
}

// ---------- Validate input ----------
if (!isset($_FILES['image']) || !isset($_POST['filename'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Missing image or filename']);
    exit;
}

if ($_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Upload error code ' . $_FILES['image']['error']]);
    exit;
}

// Sanitize filename: allow letters, digits, dash, underscore, dot only
$rawFilename = basename($_POST['filename']);
if (!preg_match('/^[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp)$/i', $rawFilename)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid filename']);
    exit;
}

// ---------- Validate MIME type ----------
$allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
$fileInfo = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($fileInfo, $_FILES['image']['tmp_name']);
finfo_close($fileInfo);

if (!in_array($mimeType, $allowedTypes, true)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid file type: ' . $mimeType]);
    exit;
}

// ---------- Validate size (5 MB) ----------
if ($_FILES['image']['size'] > 5 * 1024 * 1024) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'File too large (max 5 MB)']);
    exit;
}

// ---------- Save ----------
$uploadDir = __DIR__ . '/../assets/products/';
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$targetPath = $uploadDir . $rawFilename;

if (!move_uploaded_file($_FILES['image']['tmp_name'], $targetPath)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Failed to save file']);
    exit;
}

// ---------- Build public URL ----------
$protocol = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'];
$publicUrl = $protocol . '://' . $host . '/assets/products/' . $rawFilename;

echo json_encode([
    'success'  => true,
    'url'      => $publicUrl,
    'filename' => $rawFilename,
]);
