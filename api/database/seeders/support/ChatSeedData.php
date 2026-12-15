<?php

namespace Database\Seeders\Support;

/**
 * Sumber data tunggal untuk semua seeder live chat.
 * Urutan rooms() = urutan id conversations setelah ConversationSeeder dijalankan
 * pada database kosong (gunakan: php artisan migrate:fresh --seed).
 */
class ChatSeedData
{
    public const PASSWORD = 'password';

    public static function users(): array
    {
        return [
            ['name' => 'Alice Wijaya',   'email' => 'alice@example.test'],
            ['name' => 'Budi Santoso',   'email' => 'budi@example.test'],
            ['name' => 'Citra Lestari',  'email' => 'citra@example.test'],
            ['name' => 'Dimas Pratama',  'email' => 'dimas@example.test'],
            ['name' => 'Eka Putri',      'email' => 'eka@example.test'],
            ['name' => 'Fajar Nugroho',  'email' => 'fajar@example.test'],
            ['name' => 'Gita Rahayu',    'email' => 'gita@example.test'],
            ['name' => 'Hendra Kusuma',  'email' => 'hendra@example.test'],
            ['name' => 'Indah Permata',  'email' => 'indah@example.test'],
            ['name' => 'Joko Susilo',    'email' => 'joko@example.test'],
        ];
    }

    /**
     * members: email => ['role' => ..., 'left' => bool, 'muted' => bool]
     */
    public static function rooms(): array
    {
        return [
            [
                'type' => 'direct', 'name' => null, 'description' => null,
                'status' => 'active', 'owner' => 'alice@example.test',
                'members' => [
                    'alice@example.test' => ['role' => 'member'],
                    'budi@example.test'  => ['role' => 'member'],
                ],
            ],
            [
                'type' => 'direct', 'name' => null, 'description' => null,
                'status' => 'active', 'owner' => 'alice@example.test',
                'members' => [
                    'alice@example.test' => ['role' => 'member'],
                    'citra@example.test' => ['role' => 'member'],
                ],
            ],
            [
                'type' => 'direct', 'name' => null, 'description' => null,
                'status' => 'active', 'owner' => 'dimas@example.test',
                'members' => [
                    'dimas@example.test' => ['role' => 'member'],
                    'eka@example.test'   => ['role' => 'member'],
                ],
            ],
            [
                'type' => 'group', 'name' => 'Tim Backend',
                'description' => 'Diskusi harian tim backend.',
                'status' => 'active', 'owner' => 'alice@example.test',
                'members' => [
                    'alice@example.test' => ['role' => 'owner'],
                    'budi@example.test'  => ['role' => 'admin'],
                    'citra@example.test' => ['role' => 'member'],
                    'dimas@example.test' => ['role' => 'member'],
                    'eka@example.test'   => ['role' => 'member'],
                    'fajar@example.test' => ['role' => 'member', 'left' => true],
                ],
            ],
            [
                'type' => 'group', 'name' => 'Komunitas Kopi',
                'description' => 'Ngobrol santai seputar kopi.',
                'status' => 'active', 'owner' => 'gita@example.test',
                'members' => [
                    'gita@example.test'   => ['role' => 'owner'],
                    'hendra@example.test' => ['role' => 'admin'],
                    'indah@example.test'  => ['role' => 'member', 'muted' => true],
                    'budi@example.test'   => ['role' => 'member'],
                ],
            ],
            [
                'type' => 'support', 'name' => 'Tiket Support #1001',
                'description' => 'Pertanyaan pelanggan tentang pesanan.',
                'status' => 'active', 'owner' => 'joko@example.test',
                'members' => [
                    'joko@example.test'  => ['role' => 'member'],
                    'alice@example.test' => ['role' => 'agent'],
                    'budi@example.test'  => ['role' => 'agent'],
                ],
            ],
            [
                'type' => 'group', 'name' => 'Proyek Lama (Arsip)',
                'description' => 'Room yang sudah diarsipkan.',
                'status' => 'archived', 'owner' => 'citra@example.test',
                'members' => [
                    'citra@example.test' => ['role' => 'owner'],
                    'dimas@example.test' => ['role' => 'member'],
                ],
            ],
        ];
    }
}
