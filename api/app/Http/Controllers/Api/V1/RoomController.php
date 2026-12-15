<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\ConversationStatus;
use App\Enums\ConversationType;
use App\Enums\ParticipantRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreRoomRequest;
use App\Http\Resources\ConversationResource;
use App\Models\Conversation;
use App\Models\OutboxEvent;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class RoomController extends Controller
{
    /**
     * GET /api/v1/rooms
     * Room milik user yang login, urut pesan terbaru, dengan unread_count.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $user = $request->user();

        $rooms = Conversation::query()
            ->visibleTo($user)
            ->with(['lastMessage.sender', 'activeParticipants.user'])
            ->withCount(['messages as unread_count' => function (Builder $q) use ($user) {
                $q->where('sender_id', '!=', $user->id)
                    ->whereRaw(
                        'messages.id > COALESCE((
                            SELECT cp.last_read_message_id
                            FROM conversation_participants cp
                            WHERE cp.conversation_id = messages.conversation_id
                              AND cp.user_id = ?
                        ), 0)',
                        [$user->id]
                    );
            }])
            ->orderByRaw('last_message_at IS NULL')
            ->orderByDesc('last_message_at')
            ->orderByDesc('id')
            ->paginate((int) ($validated['per_page'] ?? 20))
            ->withQueryString();

        return ConversationResource::collection($rooms);
    }

    /**
     * POST /api/v1/rooms
     * Insert conversations + conversation_participants dalam satu transaction.
     * Untuk direct, room yang sudah ada antara dua user yang sama dipakai ulang.
     */
    public function store(StoreRoomRequest $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validated();
        $type = ConversationType::from($data['type']);

        $others = User::query()
            ->whereIn('public_id', $data['participant_ids'] ?? [])
            ->get();

        if ($type === ConversationType::Direct) {
            $other = $others->first();

            $existing = Conversation::query()
                ->where('type', ConversationType::Direct->value)
                ->whereHas('participants', fn (Builder $q) => $q->where('user_id', $user->id))
                ->whereHas('participants', fn (Builder $q) => $q->where('user_id', $other->id))
                ->first();

            if ($existing) {
                $existing->load(['activeParticipants.user', 'lastMessage.sender']);

                return (new ConversationResource($existing))->response()->setStatusCode(200);
            }
        }

        $room = DB::transaction(function () use ($user, $data, $type, $others) {
            $room = Conversation::create([
                'type' => $type,
                'name' => $type === ConversationType::Direct ? null : ($data['name'] ?? null),
                'description' => $data['description'] ?? null,
                'created_by' => $user->id,
                'status' => ConversationStatus::Active,
            ]);

            $now = now();

            $room->participants()->create([
                'user_id' => $user->id,
                'role' => $type === ConversationType::Direct ? ParticipantRole::Member : ParticipantRole::Owner,
                'joined_at' => $now,
            ]);

            foreach ($others as $other) {
                $room->participants()->create([
                    'user_id' => $other->id,
                    'role' => ParticipantRole::Member,
                    'joined_at' => $now,
                ]);

                // Beri tahu peserta lain lewat channel pribadinya agar daftar room ter-update.
                OutboxEvent::record(
                    aggregateType: 'conversation',
                    aggregateId: $room->id,
                    eventType: 'room.created',
                    channel: 'users.'.$other->public_id,
                    data: [
                        'room_id' => $room->public_id,
                        'type' => $type->value,
                        'name' => $room->name,
                    ],
                );
            }

            return $room;
        });

        $room->load(['activeParticipants.user']);

        return (new ConversationResource($room))->response()->setStatusCode(201);
    }

    /**
     * GET /api/v1/rooms/{room}
     */
    public function show(Conversation $room): ConversationResource
    {
        Gate::authorize('view', $room);

        $room->load(['activeParticipants.user', 'lastMessage.sender']);

        return new ConversationResource($room);
    }
}
