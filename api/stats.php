<?php
/* ============================================================
   THE FUN FOOD — Dashboard Stats API
   GET /api/stats.php
   Returns: { success, stats }
   ============================================================ */

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    errorResponse('Method not allowed', 405);
}

// ─── Read all orders ──────────────────────────────────────────
$orders = readOrders();

// ─── Calculate stats ──────────────────────────────────────────
$todayOrders   = 0;
$todayRevenue  = 0;
$totalRevenue  = 0;
$pendingOrders = 0;
$deliveredToday = 0;

$statusCounts  = [
    'received'   => 0,
    'preparing'  => 0,
    'ready'      => 0,
    'delivering' => 0,
    'delivered'  => 0,
    'cancelled'  => 0,
];

foreach ($orders as $order) {
    $status    = $order['status']   ?? 'received';
    $total     = (int)($order['total']    ?? 0);
    $createdAt = $order['createdAt'] ?? '';

    // Total revenue
    if ($status !== 'cancelled') {
        $totalRevenue += $total;
    }

    // Status counts
    if (array_key_exists($status, $statusCounts)) {
        $statusCounts[$status]++;
    }

    // Today's stats
    if (isToday($createdAt)) {
        $todayOrders++;
        if ($status !== 'cancelled') {
            $todayRevenue += $total;
        }
        if ($status === 'delivered') {
            $deliveredToday++;
        }
    }

    // Pending = received + preparing + ready
    if (in_array($status, ['received', 'preparing', 'ready'])) {
        $pendingOrders++;
    }
}

// ─── Recent orders (last 5) ───────────────────────────────────
$recentOrders = array_slice($orders, 0, 5);

// ─── Return stats ─────────────────────────────────────────────
jsonResponse([
    'success' => true,
    'stats'   => [
        'todayOrders'    => $todayOrders,
        'todayRevenue'   => $todayRevenue,
        'totalRevenue'   => $totalRevenue,
        'totalOrders'    => count($orders),
        'pendingOrders'  => $pendingOrders,
        'deliveredToday' => $deliveredToday,
        'statusCounts'   => $statusCounts,
    ],
    'recentOrders' => $recentOrders,
]);
