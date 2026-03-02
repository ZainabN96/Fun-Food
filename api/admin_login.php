<?php
/* ============================================================
   THE FUN FOOD — Admin Login API
   POST /api/admin_login.php
   Body: { username, password }
   Returns: { success, message }
   ============================================================ */

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    errorResponse('Method not allowed', 405);
}

session_start();

$body     = getRequestBody();
$username = trim($body['username'] ?? '');
$password = $body['password'] ?? '';

// ─── Validate ─────────────────────────────────────────────────
if (empty($username) || empty($password)) {
    errorResponse('Username and password are required');
}

// ─── Check credentials ────────────────────────────────────────
// Use hash_equals to prevent timing attacks
$validUser = hash_equals(ADMIN_USERNAME, $username);
$validPass = hash_equals(ADMIN_PASSWORD, $password);

if ($validUser && $validPass) {
    $_SESSION['funfood_admin']      = true;
    $_SESSION['funfood_admin_user'] = $username;
    $_SESSION['funfood_login_time'] = time();

    jsonResponse([
        'success'  => true,
        'message'  => 'Login successful',
        'username' => $username,
        'token'    => base64_encode($username . ':' . $password) // simple token
    ]);
} else {
    // Add a small delay to prevent brute force
    usleep(500000); // 0.5 second
    errorResponse('Invalid username or password', 401);
}
