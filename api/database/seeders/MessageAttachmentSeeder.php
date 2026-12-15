<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class MessageAttachmentSeeder extends Seeder
{
    /**
     * Hanya metadata. File fisik dummy TIDAK dibuat di storage;
     * buat manual jika UI perlu benar-benar menampilkan/mengunduh file.
     */
    public function run(): void
    {
        $files = [
            ['ext' => 'pdf',  'mime' => 'application/pdf'],
            ['ext' => 'docx', 'mime' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
            ['ext' => 'xlsx', 'mime' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
            ['ext' => 'zip',  'mime' => 'application/zip'],
        ];

        $messages = DB::table('messages')
            ->whereIn('type', ['image', 'file'])
            ->get(['id', 'type', 'created_at']);

        $rows = [];
        foreach ($messages as $n => $m) {
            $ulid = (string) Str::ulid();

            if ($m->type === 'image') {
                $ext = 'jpg';
                $mime = 'image/jpeg';
                $name = 'foto-' . ($n + 1) . '.jpg';
                $size = random_int(80_000, 3_000_000);
            } else {
                $f = $files[array_rand($files)];
                $ext = $f['ext'];
                $mime = $f['mime'];
                $name = 'dokumen-' . ($n + 1) . '.' . $ext;
                $size = random_int(20_000, 8_000_000);
            }

            $rows[] = [
                'public_id'     => $ulid,
                'message_id'    => $m->id,
                'disk'          => 'local',
                'file_path'     => 'chat-attachments/' . strtolower($ulid) . '.' . $ext,
                'original_name' => $name,
                'mime_type'     => $mime,
                'size'          => $size,
                'created_at'    => $m->created_at,
                'updated_at'    => $m->created_at,
            ];
        }

        foreach (array_chunk($rows, 200) as $chunk) {
            DB::table('message_attachments')->insert($chunk);
        }
    }
}
