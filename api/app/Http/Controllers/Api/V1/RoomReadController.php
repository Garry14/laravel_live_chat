<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\MarkRoomReadRequest;
use App\Models\Conversation;
use App\Models\MessageRead;
use App\Models\OutboxEvent;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class RoomReadController extends Controller
{
    /**
     * POST /api/v1/rooms/{room}/read
     * Menggeser cursor baca (last_read_message_id) ke pesan yang dikirim,
     * mencatat read receipt untuk pesan itu, dan broadcast "conversation.read".
     */
    public function __invoke(MarkRoomReadRequest $request, Conversation $room): JsonResponse
    {
        Gate::authorize('view', $room);

        $user = $request->user();

        $message = $room->messages()
            ->where('public_id', $request->validated('message_id'))
            ->firstOrFail();

        $participant = $room->participants()
            ->where('user_id', $user->id)
            ->whereNull('left_at')
            ->firstOrFail();

        $now = now();

        DB::transaction(function () use ($room, $user, $message, $participant, $now) {
            // Cursor hanya boleh maju, tidak mundur.
            $moved = $room->participants()
                ->whereKey($participant->id)
                ->where(function ($q) use ($message) {
                    $q->whereNull('last_read_message_id')
                        ->orWhere('last_read_message_id', '<', $message->id);
                })
                ->update([
                    'last_read_message_id' => $message->id,
                    'last_read_at' => $now,
                ]);

            if ($message->sender_id !== $user->id) {
                MessageRead::upsert(
                    [[
                        'message_id' => $message->id,
                        'user_id' => $user->id,
                        'read_at' => $now,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]],
                    ['message_id', 'user_id'],
                    ['updated_at'],
                );
            }

            if ($moved) {
                OutboxEvent::record(
                    aggregateType: 'conversation',
                    aggregateId: $room->id,
                    eventType: 'conversation.read',
                    channel: $room->broadcastChannelName(),
                    data: [
                        'room_id' => $room->public_id,
                        'user_id' => $user->public_id,
                        'last_read_message_id' => $message->public_id,
                        'read_at' => $now->toIso8601String(),
                    ],
                );
            }
        });

        return response()->json([
            'data' => [
                'room_id' => $room->public_id,
                'last_read_message_id' => $message->public_id,
                'read_at' => $now->toIso8601String(),
            ],
        ]);
    }
}
