<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MessageReadSeeder extends Seeder
{
    /**
     * Untuk tiap anggota aktif: 20 pesan terakhir (dari orang lain)
     * sampai cursor last_read_message_id ditandai sudah dibaca.
     */
    public function run(): void
    {
        $now = Carbon::now('UTC');

        $participants = DB::table('conversation_participants')
            ->whereNotNull('last_read_message_id')
            ->get();

        foreach ($participants as $p) {
            $messages = DB::table('messages')
                ->where('conversation_id', $p->conversation_id)
                ->where('id', '<=', $p->last_read_message_id)
                ->where('sender_id', '!=', $p->user_id)
                ->where('type', '!=', 'system')
                ->orderByDesc('id')
                ->limit(20)
                ->get(['id', 'created_at']);

            $rows = [];
            foreach ($messages as $m) {
                $readAt = Carbon::parse($m->created_at, 'UTC')->addSeconds(random_int(1, 300));
                if ($readAt->gt($now)) {
                    $readAt = $now->copy();
                }
                $rows[] = [
                    'message_id' => $m->id,
                    'user_id'    => $p->user_id,
                    'read_at'    => $readAt,
                    'created_at' => $readAt,
                    'updated_at' => $readAt,
                ];
            }

            if ($rows) {
                DB::table('message_reads')->insertOrIgnore($rows);
            }
        }
    }
}
