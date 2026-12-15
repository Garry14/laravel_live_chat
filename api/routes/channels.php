<?php

use App\Models\Conversation;
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

/*
| Otorisasi private channel. Endpoint auth: POST /api/broadcasting/auth
| (dipasang di bootstrap/app.php lewat withBroadcasting).
*/

// Channel per room: hanya peserta aktif yang boleh subscribe.
Broadcast::channel('conversations.{roomId}', function (User $user, string $roomId) {
    return Conversation::query()
        ->where('public_id', $roomId)
        ->visibleTo($user)
        ->exists();
});

// Channel pribadi user (notifikasi room baru, dsb.).
Broadcast::channel('users.{userId}', function (User $user, string $userId) {
    return $user->public_id === $userId;
});
