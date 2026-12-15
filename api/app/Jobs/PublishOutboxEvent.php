<?php

namespace App\Jobs;

use App\Enums\OutboxStatus;
use App\Events\OutboxBroadcast;
use App\Models\OutboxEvent;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Throwable;

class PublishOutboxEvent implements ShouldQueue
{
    use Queueable;

    /** Retry diatur oleh tabel outbox (perintah outbox:publish), bukan oleh queue. */
    public int $tries = 1;

    public function __construct(public int $outboxEventId) {}

    public function handle(): void
    {
        // Klaim event secara atomik supaya tidak dipublish dua worker sekaligus.
        $claimed = OutboxEvent::query()
            ->whereKey($this->outboxEventId)
            ->whereIn('status', [OutboxStatus::Pending->value, OutboxStatus::Failed->value])
            ->where('available_at', '<=', now())
            ->update([
                'status' => OutboxStatus::Processing->value,
                'attempts' => DB::raw('attempts + 1'),
            ]);

        if ($claimed === 0) {
            return;
        }

        $event = OutboxEvent::findOrFail($this->outboxEventId);

        try {
            broadcast(new OutboxBroadcast(
                channelName: $event->payload['channel'],
                eventName: $event->event_type,
                data: $event->payload['data'] ?? [],
                eventId: $event->event_id,
            ));

            $event->forceFill([
                'status' => OutboxStatus::Published,
                'published_at' => now(),
            ])->save();
        } catch (Throwable $e) {
            // Backoff: 10s, 20s, 40s, ... maksimal 5 menit.
            $delay = min(300, 5 * (2 ** $event->attempts));

            $event->forceFill([
                'status' => OutboxStatus::Failed,
                'available_at' => now()->addSeconds($delay),
            ])->save();

            report($e);
        }
    }
}
