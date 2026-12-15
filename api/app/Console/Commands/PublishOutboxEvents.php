<?php

namespace App\Console\Commands;

use App\Enums\OutboxStatus;
use App\Jobs\PublishOutboxEvent;
use App\Models\OutboxEvent;
use Illuminate\Console\Command;

class PublishOutboxEvents extends Command
{
    protected $signature = 'outbox:publish {--limit=100} {--max-attempts=10}';

    protected $description = 'Publish ulang outbox_events yang pending/failed ke Reverb';

    public function handle(): int
    {
        // Event yang macet di "processing" > 5 menit (worker mati) dikembalikan ke antrean.
        OutboxEvent::query()
            ->where('status', OutboxStatus::Processing->value)
            ->where('updated_at', '<', now()->subMinutes(5))
            ->update(['status' => OutboxStatus::Failed->value]);

        $ids = OutboxEvent::query()
            ->whereIn('status', [OutboxStatus::Pending->value, OutboxStatus::Failed->value])
            ->where('available_at', '<=', now())
            ->where('attempts', '<', (int) $this->option('max-attempts'))
            ->orderBy('id')
            ->limit((int) $this->option('limit'))
            ->pluck('id');

        foreach ($ids as $id) {
            PublishOutboxEvent::dispatchSync($id);
        }

        $this->info("Diproses: {$ids->count()} event.");

        return self::SUCCESS;
    }
}
