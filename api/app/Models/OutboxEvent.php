<?php

namespace App\Models;

use App\Enums\OutboxStatus;
use App\Jobs\PublishOutboxEvent;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/**
 * Transactional outbox: event realtime disimpan di transaction yang sama
 * dengan data bisnis, lalu dipublish ke Reverb oleh queue worker.
 */
class OutboxEvent extends Model
{
    protected $fillable = [
        'event_id',
        'aggregate_type',
        'aggregate_id',
        'event_type',
        'payload',
        'status',
        'attempts',
        'available_at',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'payload' => 'array',
            'status' => OutboxStatus::class,
            'attempts' => 'integer',
            'available_at' => 'datetime',
            'published_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (OutboxEvent $event) {
            $event->event_id ??= (string) Str::ulid();
            $event->status ??= OutboxStatus::Pending;
            $event->attempts ??= 0;
            $event->available_at ??= now();
        });
    }

    /**
     * Panggil DI DALAM DB::transaction. Job publish baru di-dispatch
     * setelah transaction commit.
     *
     * @param  string  $channel  nama private channel tanpa prefix "private-"
     * @param  array<string, mixed>  $data  payload minimal untuk client
     */
    public static function record(
        string $aggregateType,
        int $aggregateId,
        string $eventType,
        string $channel,
        array $data,
    ): self {
        $event = static::create([
            'aggregate_type' => $aggregateType,
            'aggregate_id' => $aggregateId,
            'event_type' => $eventType,
            'payload' => [
                'channel' => $channel,
                'data' => $data,
            ],
        ]);

        PublishOutboxEvent::dispatch($event->id)->afterCommit();

        return $event;
    }
}
