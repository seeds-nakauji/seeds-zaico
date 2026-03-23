<?php

namespace App\Http\Requests;

use App\Enums\ItemStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'string', 'max:255'],
            'model_number' => ['nullable', 'string', 'max:255'],
            'serial_number' => ['nullable', 'string', 'max:255', Rule::unique('items', 'serial_number')->ignore($this->route('item'))],
            'category_id' => ['nullable', 'exists:categories,id'],
            'location_id' => ['nullable', 'exists:locations,id'],
            'status' => ['sometimes', Rule::enum(ItemStatus::class)],
            'reorder_point' => ['nullable', 'integer', 'min:0'],
            'notes' => ['nullable', 'string'],
            'acquired_at' => ['nullable', 'date'],
        ];
    }
}
