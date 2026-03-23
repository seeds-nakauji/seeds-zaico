<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StockMovementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'item_id' => $this->item_id,
            'type' => $this->type instanceof \BackedEnum ? $this->type->value : $this->type,
            'quantity' => $this->quantity,
            'reason' => $this->reason,
            'reference' => $this->reference,
            'meta' => $this->meta,
            'created_at' => $this->created_at?->toIso8601String(),
            'user' => $this->whenLoaded('user', fn () => [
                'id' => $this->user?->id,
                'name' => $this->user?->name,
            ]),
            'item' => ItemResource::make($this->whenLoaded('item')),
        ];
    }
}
