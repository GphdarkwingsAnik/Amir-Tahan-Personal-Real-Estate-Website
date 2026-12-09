<?php
declare(strict_types=1);

require __DIR__ . '/_guard.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && admin_csrf_ok()) {
    admin_logout();
}

admin_redirect('/admin/');
