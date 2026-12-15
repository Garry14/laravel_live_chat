<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class MarkRoomReadRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // public_id pesan terakhir yang sudah dibaca.
            'message_id' => ['required', 'string', 'size:26'],
        ];
    }
}
