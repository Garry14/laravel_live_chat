<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\ConversationType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRoomRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $type = $this->input('type');

        return [
            'type' => ['required', Rule::enum(ConversationType::class)],
            'name' => ['nullable', 'string', 'max:150', Rule::requiredIf($type === 'group')],
            'description' => ['nullable', 'string', 'max:1000'],
            // direct: tepat 1 user lain. group: 1–99 user lain. support: tidak boleh diisi.
            'participant_ids' => [
                Rule::requiredIf(in_array($type, ['direct', 'group'], true)),
                Rule::prohibitedIf($type === 'support'),
                'array',
                $type === 'direct' ? 'size:1' : 'max:99',
            ],
            'participant_ids.*' => [
                'string',
                'size:26',
                'distinct',
                Rule::notIn([$this->user()->public_id]),
                Rule::exists('users', 'public_id')
                    ->where('status', 'active')
                    ->whereNull('deleted_at'),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'participant_ids.*.not_in' => 'Tidak perlu memasukkan diri sendiri ke participant_ids.',
            'participant_ids.*.exists' => 'User tidak ditemukan atau tidak aktif.',
            'participant_ids.size' => 'Room direct harus berisi tepat 1 user lain.',
        ];
    }
}
