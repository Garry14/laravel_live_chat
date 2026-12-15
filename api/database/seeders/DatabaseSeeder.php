<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Jalankan pada database kosong: php artisan migrate:fresh --seed
     * outbox_events sengaja tidak di-seed (diisi oleh aplikasi saat kirim pesan).
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            ConversationSeeder::class,
            ConversationParticipantSeeder::class,
            MessageSeeder::class,
            MessageReadSeeder::class,
            MessageAttachmentSeeder::class,
            DeviceSeeder::class,
        ]);
    }
}
