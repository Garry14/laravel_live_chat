<?php

namespace Database\Seeders;

use Database\Seeders\Support\ChatSeedData;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $now = now('UTC');
        $hash = Hash::make(ChatSeedData::PASSWORD); // di-hash sekali agar seeding cepat

        foreach (ChatSeedData::users() as $user) {
            DB::table('users')->insert([
                'public_id'         => (string) Str::ulid(),
                'name'              => $user['name'],
                'email'             => $user['email'],
                'email_verified_at' => $now,
                'password'          => $hash,
                'avatar'            => null,
                'status'            => 'active',
                'last_seen_at'      => $now->copy()->subMinutes(random_int(1, 600)),
                'remember_token'    => Str::random(10),
                'created_at'        => $now,
                'updated_at'        => $now,
            ]);
        }
    }
}
