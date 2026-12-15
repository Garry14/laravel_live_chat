<?php

namespace Database\Seeders;

use Database\Seeders\Support\ChatSeedData;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ConversationSeeder extends Seeder
{
    public function run(): void
    {
        $now = now('UTC');
        $userIds = DB::table('users')->pluck('id', 'email');

        // Dimasukkan sesuai urutan rooms() agar id berurutan.
        foreach (ChatSeedData::rooms() as $room) {
            DB::table('conversations')->insert([
                'public_id'       => (string) Str::ulid(),
                'type'            => $room['type'],
                'name'            => $room['name'],
                'description'     => $room['description'],
                'created_by'      => $userIds[$room['owner']],
                'last_message_id' => null, // diisi oleh MessageSeeder
                'last_message_at' => null,
                'status'          => $room['status'],
                'created_at'      => $now->copy()->subDays(31),
                'updated_at'      => $now,
            ]);
        }
    }
}
