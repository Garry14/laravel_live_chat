<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Bentuk data user yang aman dikirim ke client.
 * id internal, password, dan remember_token tidak pernah dikirim.
 */
class UserResource extends JsonResource
{
    protected bool $showEmail = false;

    public function withEmail(): static
    {
        $this->showEmail = true;

        return $this;
    }

    public function toArray(Request $request): array
    {
        $showEmail = $this->showEmail
            || $this->resource->wasRecentlyCreated
            || $request->user()?->is($this->resource);

        return [
            'id' => $this->public_id,
            'name' => $this->name,
            // Email hanya terlihat oleh pemilik akun.
            'email' => $this->when($showEmail, $this->email),
            'avatar' => $this->avatar,
            'status' => $this->status?->value,
            'last_seen_at' => $this->last_seen_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
