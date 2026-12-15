<?php

namespace App\Policies;

use App\Enums\ConversationStatus;
use App\Models\Conversation;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class ConversationPolicy
{
    /**
     * Hanya peserta aktif yang boleh melihat room dan pesannya.
     * Bukan peserta → 404, supaya keberadaan room tidak bocor.
     */
    public function view(User $user, Conversation $conversation): Response
    {
        return $conversation->hasActiveParticipant($user)
            ? Response::allow()
            : Response::denyAsNotFound();
    }

    public function sendMessage(User $user, Conversation $conversation): Response
    {
        if (! $conversation->hasActiveParticipant($user)) {
            return Response::denyAsNotFound();
        }

        return $conversation->status === ConversationStatus::Active
            ? Response::allow()
            : Response::deny('Room ini sudah diarsipkan atau ditutup.');
    }
}
