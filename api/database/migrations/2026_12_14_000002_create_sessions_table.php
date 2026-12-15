<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Tabel sessions bawaan Laravel 11.
 * Dipakai saat SESSION_DRIVER=database (login SPA Sanctum berbasis cookie session).
 *
 * Di Laravel 11 tabel ini aslinya ikut dibuat oleh migration create_users_table.
 * Pengecekan hasTable mencegah error "table already exists" jika di sana masih ada.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('sessions')) {
            return;
        }

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
    }
};