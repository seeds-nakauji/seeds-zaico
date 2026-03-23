<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\MovementType;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreStockMovementRequest;
use App\Http\Resources\StockMovementResource;
use App\Models\Item;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;

class ItemMovementController extends Controller
{
    public function __construct(
        protected InventoryService $inventoryService
    ) {}

    public function store(StoreStockMovementRequest $request, Item $item): JsonResponse
    {
        $this->authorize('update', $item);

        $data = $request->validated();
        $type = MovementType::from($data['type']);

        $movement = $this->inventoryService->recordMovement(
            $item,
            $type,
            $request->user(),
            $data
        );

        $this->inventoryService->applyStatusForMovement($item->fresh(), $type);

        return StockMovementResource::make($movement->load('user'))
            ->response()
            ->setStatusCode(201);
    }
}
