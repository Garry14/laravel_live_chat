<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('conversations', function (Blueprint $table) {
            $table->id();
            $table->char('public_id', 26)->unique();
            $table->enum('type', ['direct', 'group', 'support']);
            $table->string('name', 150)->nullable();
            $table->text('description')->nullable();
            $table->foreignId('created_by')
                ->constrained('users')
                ->restrictOnDelete();
            // last_message_id is added in a later migration to avoid a circular dependency.
            $table->unsignedBigInteger('last_message_id')->nullable();
            $table->timestamp('last_message_at')->nullable();
            $table->enum('status', ['active', 'archived', 'closed'])->default('active');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['type', 'status']);
            $table->index('last_message_at');
            $table->index('created_by');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('conversations');
    }
};
