<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'model_number' => $this->model_number,
            'serial_number' => $this->serial_number,
            'status' => $this->status instanceof \BackedEnum ? $this->status->value : $this->status,
            'reorder_point' => $this->reorder_point,
            'notes' => $this->notes,
            'acquired_at' => $this->acquired_at?->format('Y-m-d'),
            'category' => CategoryResource::make($this->whenLoaded('category')),
            'location' => LocationResource::make($this->whenLoaded('location')),
            'active_assignment' => AssignmentResource::make($this->whenLoaded('activeAssignment')),
            'stock_movements' => StockMovementResource::collection($this->whenLoaded('stockMovements')),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
