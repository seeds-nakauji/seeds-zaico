<?php

namespace App\Services;

use App\Enums\ItemStatus;
use App\Enums\MovementType;
use App\Models\Item;
use App\Models\StockMovement;
use App\Models\User;

class InventoryService
{
    public function recordMovement(Item $item, MovementType $type, ?User $user, array $data = []): StockMovement
    {
        return StockMovement::create([
            'item_id' => $item->id,
            'user_id' => $user?->id,
            'type' => $type,
            'quantity' => $data['quantity'] ?? 1,
            'reason' => $data['reason'] ?? null,
            'reference' => $data['reference'] ?? null,
            'meta' => $data['meta'] ?? null,
        ]);
    }

    public function applyStatusForMovement(Item $item, MovementType $type): void
    {
        $status = match ($type) {
            MovementType::Dispose => ItemStatus::Disposed,
            MovementType::StockOut => ItemStatus::Retired,
            MovementType::StockIn => ItemStatus::InStock,
            default => null,
        };

        if ($status !== null) {
            $item->update(['status' => $status]);
        }
    }
}
