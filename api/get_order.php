<?php
/* ============================================================
   THE FUN FOOD — Get Single Order API
   GET /api/get_order.php?id=FFAB1234
   Returns: { success, order }
   ============================================================ */

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    errorResponse('Method not allowed', 405);
}

$orderId = strtoupper(trim($_GET['id'] ?? ''));

if (empty($orderId)) {
    errorResponse('Order ID is required');
}

// Validate format (FF + 2 letters + 4 digits)
if (!preg_match('/^FF[A-Z]{2}\d{4}$/', $orderId)) {
    errorResponse('Invalid order ID format', 404);
}

// ─── Find order ──────────────────────────────────────────────
$orders = readOrders();
$order = null;

foreach ($orders as $o) {
    if (strtoupper($o['orderId'] ?? '') === $orderId) {
        $order = $o;
        break;
    }
}

if (!$order) {
    errorResponse('Order not found', 404);
}

// ─── Return order ─────────────────────────────────────────────
jsonResponse([
    'success' => true,
    'order'   => $order
]);
