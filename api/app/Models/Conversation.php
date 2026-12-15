<?php

namespace App\Models;

use App\Enums\ConversationStatus;
use App\Enums\ConversationType;
use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Tabel internal "conversations" = resource API "/rooms".
 */
class Conversation extends Model
{
    use HasPublicId, SoftDeletes;

    protected $fillable = [
        'type',
        'name',
        'description',
        'created_by',
        'status',
    ];

    protected $hidden = ['id'];

    protected $attributes = [
        'status' => 'active',
    ];

    protected function casts(): array
    {
        return [
            'type' => ConversationType::class,
            'status' => ConversationStatus::class,
            'last_message_at' => 'datetime',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by')->withTrashed();
    }

    public function participants(): HasMany
    {
        return $this->hasMany(ConversationParticipant::class);
    }

    public function activeParticipants(): HasMany
    {
        return $this->participants()->whereNull('left_at');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }

    public function lastMessage(): BelongsTo
    {
        return $this->belongsTo(Message::class, 'last_message_id');
    }

    /**
     * Hanya room di mana user masih menjadi peserta aktif.
     */
    public function scopeVisibleTo(Builder $query, User $user): void
    {
        $query->whereHas('participants', function (Builder $q) use ($user) {
            $q->where('user_id', $user->id)->whereNull('left_at');
        });
    }

    public function hasActiveParticipant(User $user): bool
    {
        return $this->participants()
            ->where('user_id', $user->id)
            ->whereNull('left_at')
            ->exists();
    }

    public function broadcastChannelName(): string
    {
        return 'conversations.'.$this->public_id;
    }
}
