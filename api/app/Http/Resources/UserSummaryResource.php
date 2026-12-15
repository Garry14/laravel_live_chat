<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Versi ringkas user untuk ditempel di pesan/room dan payload broadcast.
 * Tidak pernah memuat email.
 */
class UserSummaryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->public_id,
            'name' => $this->name,
            'avatar' => $this->avatar,
        ];
    }
}
