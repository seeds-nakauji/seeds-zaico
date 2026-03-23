<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AssignmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'item_id' => $this->item_id,
            'user_id' => $this->user_id,
            'assignee_name' => $this->assignee_name,
            'assigned_by' => $this->assigned_by,
            'started_at' => $this->started_at?->format('Y-m-d'),
            'due_at' => $this->due_at?->format('Y-m-d'),
            'returned_at' => $this->returned_at?->toIso8601String(),
            'status' => $this->status instanceof \BackedEnum ? $this->status->value : $this->status,
            'notes' => $this->notes,
            'user' => $this->whenLoaded('user', fn () => [
                'id' => $this->user?->id,
                'name' => $this->user?->name,
                'email' => $this->user?->email,
            ]),
            'item' => ItemResource::make($this->whenLoaded('item')),
        ];
    }
}
