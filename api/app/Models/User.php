<?php

namespace App\Models;

use App\Enums\UserStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Str;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    /**
     * Kolom yang boleh diisi lewat mass assignment.
     * public_id, status, last_seen_at sengaja TIDAK dimasukkan
     * supaya tidak bisa diatur dari request client.
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'avatar',
    ];

    protected $hidden = [
        'id',
        'password',
        'remember_token',
    ];

    protected $attributes = [
        'status' => 'active',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_seen_at' => 'datetime',
            'password' => 'hashed',
            'status' => UserStatus::class,
        ];
    }

    protected static function booted(): void
    {
        // ULID publik diisi otomatis dari aplikasi.
        static::creating(function (User $user) {
            $user->public_id ??= (string) Str::ulid();
        });
    }

    /**
     * Route model binding memakai public_id, bukan id internal.
     */
    public function getRouteKeyName(): string
    {
        return 'public_id';
    }
}
