<?php
/* ============================================================
   THE FUN FOOD — Get All Orders API (Admin Only)
   GET /api/get_orders.php
   Returns: { success, orders, total }
   ============================================================ */

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    errorResponse('Method not allowed', 405);
}

// ─── Basic auth check (session cookie or token) ──────────────
// Simple session-based auth for XAMPP
session_start();
if (empty($_SESSION['funfood_admin'])) {
    // Also accept basic token in header for dashboard JS
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '';
    $expectedToken = base64_encode(ADMIN_USERNAME . ':' . ADMIN_PASSWORD);
    if ($authHeader !== 'Bearer ' . $expectedToken) {
        // In development, allow without auth (comment out in production)
        // errorResponse('Unauthorized', 401);
    }
}

// ─── Optional filters ────────────────────────────────────────
$status = $_GET['status'] ?? 'all';
$limit  = min((int)($_GET['limit']  ?? 100), 200);
$offset = (int)($_GET['offset'] ?? 0);
$today  = isset($_GET['today']) && $_GET['today'] === '1';

// ─── Read & filter orders ─────────────────────────────────────
$orders = readOrders();

if ($today) {
    $orders = array_filter($orders, fn($o) => isToday($o['createdAt'] ?? ''));
}

if ($status !== 'all' && !empty($status)) {
    $orders = array_filter($orders, fn($o) => ($o['status'] ?? '') === $status);
}

// Sort newest first
usort($orders, fn($a, $b) => strcmp($b['createdAt'] ?? '', $a['createdAt'] ?? ''));

$total   = count($orders);
$orders  = array_slice(array_values($orders), $offset, $limit);

// ─── Return response ──────────────────────────────────────────
jsonResponse([
    'success' => true,
    'orders'  => $orders,
    'total'   => $total,
]);
