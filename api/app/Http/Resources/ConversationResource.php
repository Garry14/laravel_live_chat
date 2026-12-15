<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Resource API "room" (tabel internal: conversations).
 */
class ConversationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->public_id,
            'type' => $this->type?->value,
            'name' => $this->name,
            'description' => $this->description,
            'status' => $this->status?->value,
            'participants' => ParticipantResource::collection($this->whenLoaded('activeParticipants')),
            'last_message' => new MessageResource($this->whenLoaded('lastMessage')),
            'last_message_at' => $this->last_message_at?->toIso8601String(),
            'unread_count' => $this->whenHas('unread_count', fn () => (int) $this->unread_count),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
