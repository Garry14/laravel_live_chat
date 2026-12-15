<?php

namespace Database\Seeders;

use Database\Seeders\Support\ChatSeedData;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ConversationParticipantSeeder extends Seeder
{
    public function run(): void
    {
        $now = now('UTC');
        $userIds = DB::table('users')->pluck('id', 'email');
        $conversationIds = DB::table('conversations')->orderBy('id')->pluck('id')->values();
        $rooms = ChatSeedData::rooms();

        foreach ($rooms as $index => $room) {
            $conversationId = $conversationIds[$index];

            foreach ($room['members'] as $email => $opts) {
                DB::table('conversation_participants')->insert([
                    'conversation_id'      => $conversationId,
                    'user_id'              => $userIds[$email],
                    'role'                 => $opts['role'],
                    'joined_at'            => $now->copy()->subDays(31),
                    // Anggota yang "left" keluar 10 hari lalu (untuk uji aturan membership aktif)
                    'left_at'              => ! empty($opts['left']) ? $now->copy()->subDays(10) : null,
                    'last_read_message_id' => null, // diisi oleh MessageSeeder
                    'last_read_at'         => null,
                    'is_muted'             => ! empty($opts['muted']),
                    'created_at'           => $now->copy()->subDays(31),
                    'updated_at'           => $now,
                ]);
            }
        }
    }
}
