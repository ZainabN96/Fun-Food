<?php
/* ============================================================
   THE FUN FOOD — Place Order API
   POST /api/place_order.php
   Body: { customer, items, payment, subtotal, total, ... }
   Returns: { success, orderId, message }
   ============================================================ */

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    errorResponse('Method not allowed', 405);
}

$body = getRequestBody();

// ─── Validate required fields ───────────────────────────────
$customer = $body['customer'] ?? null;
$items    = $body['items']    ?? [];
$payment  = $body['payment']  ?? 'cod';
$total    = $body['total']    ?? 0;

if (!$customer || !isset($customer['name'], $customer['phone'], $customer['address'])) {
    errorResponse('Customer details are required');
}

if (empty($items)) {
    errorResponse('Cart is empty');
}

if (empty(trim($customer['name']))) {
    errorResponse('Customer name is required');
}

if (!preg_match('/^[6-9]\d{9}$/', $customer['phone'])) {
    errorResponse('Invalid phone number');
}

if (empty(trim($customer['address']))) {
    errorResponse('Delivery address is required');
}

// ─── Build order object ──────────────────────────────────────
$orderId = generateOrderId();

// Ensure unique order ID
$existingOrders = readOrders();
$existingIds = array_column($existingOrders, 'orderId');
$attempts = 0;
while (in_array($orderId, $existingIds) && $attempts < 10) {
    $orderId = generateOrderId();
    $attempts++;
}

$now = (new DateTime())->format('c'); // ISO 8601

$order = [
    'orderId'       => $orderId,
    'status'        => 'received',
    'customer'      => [
        'name'    => htmlspecialchars(trim($customer['name']), ENT_QUOTES, 'UTF-8'),
        'phone'   => preg_replace('/[^0-9+]/', '', $customer['phone']),
        'address' => htmlspecialchars(trim($customer['address']), ENT_QUOTES, 'UTF-8'),
        'notes'   => htmlspecialchars(trim($customer['notes'] ?? ''), ENT_QUOTES, 'UTF-8'),
    ],
    'items'         => array_map(function($item) {
        return [
            'id'    => $item['id']    ?? '',
            'name'  => $item['name']  ?? '',
            'price' => (int)($item['price'] ?? 0),
            'qty'   => (int)($item['qty']   ?? 1),
            'emoji' => $item['emoji']  ?? '🍽️',
        ];
    }, $items),
    'payment'       => in_array($payment, ['cod', 'upi']) ? $payment : 'cod',
    'subtotal'      => (int)($body['subtotal']     ?? 0),
    'discount'      => (int)($body['discount']     ?? 0),
    'deliveryCharge'=> (int)($body['deliveryCharge']?? 0),
    'total'         => (int)$total,
    'coupon'        => $body['coupon'] ?? '',
    'createdAt'     => $now,
    'updatedAt'     => $now,
    'statusHistory' => [
        ['status' => 'received', 'time' => $now]
    ]
];

// ─── Save order ──────────────────────────────────────────────
$orders = readOrders();
array_unshift($orders, $order); // newest first

if (!writeOrders($orders)) {
    errorResponse('Failed to save order. Please try again.', 500);
}

// ─── Success response ────────────────────────────────────────
jsonResponse([
    'success'  => true,
    'orderId'  => $orderId,
    'status'   => 'received',
    'message'  => 'Order placed successfully!',
    'order'    => $order,
]);
