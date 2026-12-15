<?php

namespace App\Models\Concerns;

use Illuminate\Support\Str;

/**
 * ULID publik (kolom public_id) untuk identifier API.
 * Primary key BIGINT tetap dipakai secara internal untuk join.
 */
trait HasPublicId
{
    public static function bootHasPublicId(): void
    {
        static::creating(function ($model) {
            $model->public_id ??= (string) Str::ulid();
        });
    }

    public function getRouteKeyName(): string
    {
        return 'public_id';
    }
}
