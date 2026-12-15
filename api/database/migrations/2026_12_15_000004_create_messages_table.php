<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->char('public_id', 26)->unique();
            $table->foreignId('conversation_id')
                ->constrained('conversations')
                ->cascadeOnDelete();
            $table->foreignId('sender_id')
                ->constrained('users')
                ->restrictOnDelete();
            $table->uuid('client_message_id')->nullable();
            $table->enum('type', ['text', 'image', 'file', 'system'])->default('text');
            $table->text('body')->nullable();
            $table->unsignedBigInteger('reply_to_id')->nullable();
            $table->timestamp('edited_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('reply_to_id')
                ->references('id')->on('messages')
                ->nullOnDelete();

            $table->unique(['sender_id', 'client_message_id'], 'messages_sender_client_message_unique');
            $table->index(['conversation_id', 'id'], 'messages_room_id_index');
            $table->index(['conversation_id', 'created_at'], 'messages_room_created_index');
            $table->index(['sender_id', 'created_at']);
            $table->index('reply_to_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('messages');
    }
};
