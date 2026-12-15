<?php

namespace App\Events;

use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;

/**
 * Event broadcast generik yang dikirim dari outbox_events.
 * ShouldBroadcastNow karena sudah berjalan di dalam queue worker.
 *
 * Di frontend (Laravel Echo):
 *   Echo.private(`conversations.${roomId}`).listen('.message.sent', (e) => ...)
 */
class OutboxBroadcast implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets;

    /**
     * @param  array<string, mixed>  $data
     */
    public function __construct(
        public string $channelName,
        public string $eventName,
        public array $data,
        public string $eventId,
    ) {}

    public function broadcastOn(): array
    {
        return [new PrivateChannel($this->channelName)];
    }

    public function broadcastAs(): string
    {
        return $this->eventName;
    }

    public function broadcastWith(): array
    {
        // event_id dipakai client untuk dedup (consumer idempotent).
        return ['event_id' => $this->eventId] + $this->data;
    }
}
