<?php

namespace App\Models;

use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MessageAttachment extends Model
{
    use HasPublicId;

    protected $fillable = [
        'message_id',
        'disk',
        'file_path',
        'original_name',
        'mime_type',
        'size',
    ];

    // Lokasi file tidak pernah dikirim ke client.
    protected $hidden = ['id', 'disk', 'file_path'];

    protected function casts(): array
    {
        return [
            'size' => 'integer',
        ];
    }

    public function message(): BelongsTo
    {
        return $this->belongsTo(Message::class);
    }
}
