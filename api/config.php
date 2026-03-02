<?php
/* ============================================================
   THE FUN FOOD — API Configuration
   ============================================================ */

// Admin credentials (change these in production!)
define('ADMIN_USERNAME', 'admin');
define('ADMIN_PASSWORD', 'funfood@123');

// File paths
define('ORDERS_FILE', dirname(__DIR__) . '/data/orders.json');
define('SESSIONS_FILE', dirname(__DIR__) . '/data/sessions.json');

// CORS headers (allow requests from same origin)
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

/* ─── Helper Functions ───────────────────────────────────────── */

function readOrders(): array {
    $file = ORDERS_FILE;
    if (!file_exists($file)) {
        file_put_contents($file, '[]');
        return [];
    }
    $content = file_get_contents($file);
    return json_decode($content, true) ?: [];
}

function writeOrders(array $orders): bool {
    return file_put_contents(
        ORDERS_FILE,
        json_encode(array_values($orders), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
    ) !== false;
}

function generateOrderId(): string {
    // Format: FF + 2 random letters + 4 digits => FFAB1234
    $letters = strtoupper(substr(str_shuffle('ABCDEFGHJKLMNPQRSTUVWXYZ'), 0, 2));
    $numbers = str_pad(rand(0, 9999), 4, '0', STR_PAD_LEFT);
    return 'FF' . $letters . $numbers;
}

function jsonResponse(array $data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    exit();
}

function errorResponse(string $message, int $status = 400): void {
    jsonResponse(['success' => false, 'message' => $message], $status);
}

function getRequestBody(): array {
    $raw = file_get_contents('php://input');
    return json_decode($raw, true) ?: [];
}

function isToday(string $dateStr): bool {
    try {
        $date = new DateTime($dateStr);
        $today = new DateTime('today');
        return $date->format('Y-m-d') === $today->format('Y-m-d');
    } catch (Exception $e) {
        return false;
    }
}

// Ensure data directory and file exist
if (!is_dir(dirname(ORDERS_FILE))) {
    mkdir(dirname(ORDERS_FILE), 0755, true);
}
if (!file_exists(ORDERS_FILE)) {
    file_put_contents(ORDERS_FILE, '[]');
}
