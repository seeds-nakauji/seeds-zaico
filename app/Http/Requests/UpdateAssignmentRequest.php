<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAssignmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'due_at' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
            'return' => ['sometimes', 'boolean'],
        ];
    }
}
