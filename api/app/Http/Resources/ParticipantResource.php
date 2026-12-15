<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ParticipantResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'user' => new UserSummaryResource($this->whenLoaded('user')),
            'role' => $this->role?->value,
            'joined_at' => $this->joined_at?->toIso8601String(),
            'last_read_at' => $this->last_read_at?->toIso8601String(),
        ];
    }
}
