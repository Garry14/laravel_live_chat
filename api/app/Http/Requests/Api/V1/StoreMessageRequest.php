<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class StoreMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Membership dicek di controller lewat ConversationPolicy.
        return true;
    }

    public function rules(): array
    {
        return [
            'room_id' => ['required', 'string', 'size:26'],
            'body' => ['nullable', 'string', 'max:5000', 'required_without:attachments'],
            // Idempotency key dari client: kirim ulang dengan nilai sama tidak membuat pesan ganda.
            'client_message_id' => ['nullable', 'uuid'],
            'reply_to_id' => ['nullable', 'string', 'size:26'],
            'attachments' => ['nullable', 'array', 'max:5'],
            'attachments.*' => [
                'file',
                'max:10240', // KB = 10 MB per file
                'mimes:jpg,jpeg,png,gif,webp,pdf,doc,docx,xls,xlsx,ppt,pptx,txt,csv,zip',
            ],
        ];
    }
}
