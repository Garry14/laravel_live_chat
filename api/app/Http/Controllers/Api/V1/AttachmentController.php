<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\MessageAttachment;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AttachmentController extends Controller
{
    /**
     * GET /api/v1/attachments/{attachment}
     * Unduh lampiran dari private storage setelah cek membership room.
     */
    public function show(MessageAttachment $attachment): StreamedResponse
    {
        $message = $attachment->message; // null jika pesan sudah di-soft delete
        abort_if(! $message || ! $message->conversation, 404);

        Gate::authorize('view', $message->conversation);

        $disk = Storage::disk($attachment->disk);
        abort_unless($disk->exists($attachment->file_path), 404);

        return $disk->download($attachment->file_path, $attachment->original_name);
    }
}
