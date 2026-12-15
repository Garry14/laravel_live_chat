<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class MessageSeeder extends Seeder
{
    public function run(): void
    {
        $faker = fake('id_ID');
        $now = Carbon::now('UTC');

        $conversations = DB::table('conversations')->orderBy('id')->get();

        foreach ($conversations as $conversation) {
            $participants = DB::table('conversation_participants')
                ->where('conversation_id', $conversation->id)
                ->get();

            $count = $conversation->type === 'direct' ? 120 : 250;
            $totalSeconds = 30 * 24 * 3600;
            $step = intdiv($totalSeconds, $count);
            $cursor = $now->copy()->subDays(30);

            DB::transaction(function () use (
                $conversation, $participants, $count, $step, &$cursor, $now, $faker
            ) {
                $ids = [];

                // Pesan sistem pertama
                $first = DB::table('messages')->insertGetId([
                    'public_id'         => (string) Str::ulid(),
                    'conversation_id'   => $conversation->id,
                    'sender_id'         => $conversation->created_by,
                    'client_message_id' => (string) Str::uuid(),
                    'type'              => 'system',
                    'body'              => 'Room dibuat.',
                    'reply_to_id'       => null,
                    'edited_at'         => null,
                    'created_at'        => $cursor,
                    'updated_at'        => $cursor,
                    'deleted_at'        => null,
                ]);

                $lastId = $first;
                $lastAt = $cursor->copy();

                for ($i = 0; $i < $count; $i++) {
                    $cursor = $cursor->copy()->addSeconds(random_int(max(1, intdiv($step, 2)), $step + intdiv($step, 2)));
                    if ($cursor->gt($now)) {
                        $cursor = $now->copy();
                    }

                    // Hanya anggota yang aktif pada saat pesan dikirim
                    $eligible = $participants->filter(function ($p) use ($cursor) {
                        return Carbon::parse($p->joined_at, 'UTC')->lte($cursor)
                            && ($p->left_at === null || Carbon::parse($p->left_at, 'UTC')->gt($cursor));
                    })->values();

                    if ($eligible->isEmpty()) {
                        continue;
                    }

                    $senderId = $eligible->random()->user_id;

                    $roll = random_int(1, 100);
                    $type = $roll > 96 ? 'file' : ($roll > 92 ? 'image' : 'text');

                    $body = $type === 'text' || random_int(0, 1)
                        ? $faker->sentence(random_int(3, 12))
                        : null;

                    $messageId = DB::table('messages')->insertGetId([
                        'public_id'         => (string) Str::ulid(),
                        'conversation_id'   => $conversation->id,
                        'sender_id'         => $senderId,
                        'client_message_id' => (string) Str::uuid(),
                        'type'              => $type,
                        'body'              => $body,
                        'reply_to_id'       => ($ids && random_int(1, 100) <= 10) ? $ids[array_rand($ids)] : null,
                        'edited_at'         => random_int(1, 100) <= 3 ? $cursor->copy()->addMinutes(random_int(1, 30)) : null,
                        'created_at'        => $cursor,
                        'updated_at'        => $cursor,
                        'deleted_at'        => random_int(1, 100) <= 1 ? $cursor->copy()->addMinutes(random_int(1, 60)) : null,
                    ]);

                    $ids[] = $messageId;
                    $lastId = $messageId;
                    $lastAt = $cursor->copy();
                }

                DB::table('conversations')->where('id', $conversation->id)->update([
                    'last_message_id' => $lastId,
                    'last_message_at' => $lastAt,
                    'updated_at'      => $lastAt,
                ]);

                // Cursor baca untuk anggota aktif: 70-100% dari riwayat pesan room ini
                if ($ids) {
                    foreach ($participants as $p) {
                        if ($p->left_at !== null) {
                            continue;
                        }
                        $position = max(0, (int) floor(count($ids) * random_int(70, 100) / 100) - 1);
                        $readId = $ids[$position];
                        $readAt = Carbon::parse(
                            DB::table('messages')->where('id', $readId)->value('created_at'),
                            'UTC'
                        )->addSeconds(random_int(1, 3600));
                        if ($readAt->gt($now)) {
                            $readAt = $now->copy();
                        }

                        DB::table('conversation_participants')->where('id', $p->id)->update([
                            'last_read_message_id' => $readId,
                            'last_read_at'         => $readAt,
                        ]);
                    }
                }
            });
        }
    }
}
