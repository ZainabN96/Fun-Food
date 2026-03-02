<?php
/* ============================================================
   THE FUN FOOD — Update Order Status API (Admin Only)
   POST /api/update_order.php
   Body: { orderId, status }
   Returns: { success, order }
   ============================================================ */

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    errorResponse('Method not allowed', 405);
}

$body = getRequestBody();

$orderId   = strtoupper(trim($body['orderId'] ?? ''));
$newStatus = trim($body['status'] ?? '');

// ─── Validate inputs ──────────────────────────────────────────
if (empty($orderId)) {
    errorResponse('Order ID is required');
}

$validStatuses = ['received', 'preparing', 'ready', 'delivering', 'delivered', 'cancelled'];
if (!in_array($newStatus, $validStatuses)) {
    errorResponse('Invalid status. Must be one of: ' . implode(', ', $validStatuses));
}

// ─── Find & update order ──────────────────────────────────────
$orders = readOrders();
$found  = false;
$updatedOrder = null;

foreach ($orders as &$order) {
    if (strtoupper($order['orderId'] ?? '') === $orderId) {
        $now = (new DateTime())->format('c');
        $order['status']    = $newStatus;
        $order['updatedAt'] = $now;

        // Append to status history
        if (!isset($order['statusHistory'])) {
            $order['statusHistory'] = [];
        }
        $order['statusHistory'][] = [
            'status' => $newStatus,
            'time'   => $now
        ];

        $found = true;
        $updatedOrder = $order;
        break;
    }
}
unset($order);

if (!$found) {
    errorResponse('Order not found', 404);
}

// ─── Save updated orders ──────────────────────────────────────
if (!writeOrders($orders)) {
    errorResponse('Failed to update order', 500);
}

// ─── Return success ────────────────────────────────────────────
jsonResponse([
    'success' => true,
    'message' => "Order {$orderId} updated to \"{$newStatus}\"",
    'order'   => $updatedOrder
]);
