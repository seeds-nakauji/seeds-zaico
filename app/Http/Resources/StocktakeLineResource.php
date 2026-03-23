<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StocktakeLineResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'stocktake_id' => $this->stocktake_id,
            'item_id' => $this->item_id,
            'expected_quantity' => $this->expected_quantity,
            'counted_quantity' => $this->counted_quantity,
            'note' => $this->note,
            'item' => ItemResource::make($this->whenLoaded('item')),
        ];
    }
}
