<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

class MessageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->public_id,
            'room_id' => $this->whenLoaded('conversation', fn () => $this->conversation->public_id),
            'client_message_id' => $this->client_message_id,
            'type' => $this->type?->value,
            'body' => $this->body,
            'sender' => new UserSummaryResource($this->whenLoaded('sender')),
            'reply_to' => $this->whenLoaded('replyTo', function () {
                if (! $this->replyTo) {
                    return null;
                }

                return [
                    'id' => $this->replyTo->public_id,
                    'body' => Str::limit((string) $this->replyTo->body, 100),
                    'sender' => $this->replyTo->relationLoaded('sender')
                        ? new UserSummaryResource($this->replyTo->sender)
                        : null,
                ];
            }),
            'attachments' => AttachmentResource::collection($this->whenLoaded('attachments')),
            'edited_at' => $this->edited_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
