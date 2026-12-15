<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class DeviceSeeder extends Seeder
{
    public function run(): void
    {
        $now = now('UTC');

        $options = [
            ['name' => 'Chrome di Windows', 'type' => 'web'],
            ['name' => 'Safari di macOS',   'type' => 'web'],
            ['name' => 'Pixel 8',           'type' => 'android'],
            ['name' => 'Galaxy S24',        'type' => 'android'],
            ['name' => 'iPhone 15',         'type' => 'ios'],
        ];

        foreach (DB::table('users')->pluck('id') as $userId) {
            // Setiap user punya 1 device web + 0-1 device mobile (untuk uji multi-device)
            $devices = [$options[random_int(0, 1)]];
            if (random_int(0, 1)) {
                $devices[] = $options[random_int(2, 4)];
            }

            foreach ($devices as $d) {
                DB::table('devices')->insert([
                    'public_id'      => (string) Str::ulid(),
                    'user_id'        => $userId,
                    'device_name'    => $d['name'],
                    'device_type'    => $d['type'],
                    'last_active_at' => $now->copy()->subMinutes(random_int(1, 2000)),
                    'created_at'     => $now->copy()->subDays(random_int(1, 30)),
                    'updated_at'     => $now,
                ]);
            }
        }
    }
}
