<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreMessageRequest;
use App\Http\Resources\MessageResource;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\OutboxEvent;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class MessageController extends Controller
{
    private const ATTACHMENT_DISK = 'local'; // disk private (tidak bisa diakses langsung dari URL publik)

    /**
     * GET /api/v1/rooms/{room}/messages
     * Riwayat pesan, terbaru dulu, dengan cursor pagination.
     */
    public function index(Request $request, Conversation $room): AnonymousResourceCollection
    {
        Gate::authorize('view', $room);

        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $messages = $room->messages()
            ->with(['sender', 'attachments', 'replyTo.sender'])
            ->orderByDesc('id')
            ->cursorPaginate((int) ($validated['per_page'] ?? 30))
            ->withQueryString()
            ->through(fn (Message $message) => $message->setRelation('conversation', $room));

        return MessageResource::collection($messages);
    }

    /**
     * POST /api/v1/messages
     * Insert messages + attachments + update conversations + insert outbox_events
     * dalam satu transaction. Broadcast dilakukan worker setelah commit.
     */
    public function store(StoreMessageRequest $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validated();

        // Jangan percaya room ID dari client: cari lalu cek membership.
        $room = Conversation::where('public_id', $data['room_id'])->first();
        abort_if(! $room, 404, 'Room tidak ditemukan.');
        Gate::authorize('sendMessage', $room);

        // Idempotency: request ulang dengan client_message_id sama → kembalikan pesan lama.
        if ($duplicate = $this->findDuplicate($user, $room, $data['client_message_id'] ?? null)) {
            return $duplicate;
        }

        $replyTo = null;
        if (! empty($data['reply_to_id'])) {
            $replyTo = $room->messages()->where('public_id', $data['reply_to_id'])->first();

            if (! $replyTo) {
                throw ValidationException::withMessages([
                    'reply_to_id' => 'Pesan yang dibalas tidak ditemukan di room ini.',
                ]);
            }
        }

        /** @var array<int, UploadedFile> $files */
        $files = $request->file('attachments', []);
        $storedPaths = [];

        try {
            // Simpan file dulu (di luar transaction); dihapus lagi kalau transaction gagal.
            $storedFiles = [];
            foreach ($files as $file) {
                $path = $file->store('chat-attachments/'.$room->public_id, self::ATTACHMENT_DISK);
                $storedPaths[] = $path;
                $storedFiles[] = [$file, $path];
            }

            $message = DB::transaction(function () use ($user, $room, $data, $replyTo, $storedFiles) {
                $message = $room->messages()->create([
                    'sender_id' => $user->id,
                    'client_message_id' => $data['client_message_id'] ?? null,
                    'type' => $this->resolveType($storedFiles),
                    'body' => $data['body'] ?? null,
                    'reply_to_id' => $replyTo?->id,
                ]);

                foreach ($storedFiles as [$file, $path]) {
                    $message->attachments()->create([
                        'disk' => self::ATTACHMENT_DISK,
                        'file_path' => $path,
                        'original_name' => Str::limit($file->getClientOriginalName(), 250, ''),
                        'mime_type' => (string) $file->getMimeType(),
                        'size' => (int) $file->getSize(),
                    ]);
                }

                $room->forceFill([
                    'last_message_id' => $message->id,
                    'last_message_at' => $message->created_at,
                ])->save();

                // Pengirim otomatis dianggap sudah membaca pesannya sendiri.
                $room->participants()
                    ->where('user_id', $user->id)
                    ->update([
                        'last_read_message_id' => $message->id,
                        'last_read_at' => now(),
                    ]);

                $message->setRelation('conversation', $room);
                $message->load(['sender', 'attachments', 'replyTo.sender']);

                OutboxEvent::record(
                    aggregateType: 'message',
                    aggregateId: $message->id,
                    eventType: 'message.sent',
                    channel: $room->broadcastChannelName(),
                    data: [
                        'message' => (new MessageResource($message))->resolve(),
                    ],
                );

                return $message;
            });
        } catch (UniqueConstraintViolationException $e) {
            // Dua request dengan client_message_id sama masuk bersamaan.
            $this->deleteFiles($storedPaths);

            if ($duplicate = $this->findDuplicate($user, $room, $data['client_message_id'] ?? null)) {
                return $duplicate;
            }

            throw $e;
        } catch (Throwable $e) {
            $this->deleteFiles($storedPaths);

            throw $e;
        }

        return (new MessageResource($message))->response()->setStatusCode(201);
    }

    private function findDuplicate(User $user, Conversation $room, ?string $clientMessageId): ?JsonResponse
    {
        if (! $clientMessageId) {
            return null;
        }

        $existing = Message::query()
            ->where('sender_id', $user->id)
            ->where('client_message_id', $clientMessageId)
            ->first();

        if (! $existing) {
            return null;
        }

        abort_if(
            $existing->conversation_id !== $room->id,
            409,
            'client_message_id sudah dipakai untuk room lain.'
        );

        $existing->setRelation('conversation', $room);
        $existing->load(['sender', 'attachments', 'replyTo.sender']);

        return (new MessageResource($existing))->response()->setStatusCode(200);
    }

    /**
     * Tipe pesan ditentukan server, bukan client (client tidak boleh mengirim "system").
     *
     * @param  array<int, array{0: UploadedFile, 1: string}>  $storedFiles
     */
    private function resolveType(array $storedFiles): MessageType
    {
        if ($storedFiles === []) {
            return MessageType::Text;
        }

        foreach ($storedFiles as [$file]) {
            if (! str_starts_with((string) $file->getMimeType(), 'image/')) {
                return MessageType::File;
            }
        }

        return MessageType::Image;
    }

    /**
     * @param  array<int, string>  $paths
     */
    private function deleteFiles(array $paths): void
    {
        if ($paths !== []) {
            Storage::disk(self::ATTACHMENT_DISK)->delete($paths);
        }
    }
}
