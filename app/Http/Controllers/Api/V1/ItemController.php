<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\ItemStatus;
use App\Enums\MovementType;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreItemRequest;
use App\Http\Requests\UpdateItemRequest;
use App\Http\Resources\ItemResource;
use App\Models\Item;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class ItemController extends Controller
{
    public function __construct(
        protected InventoryService $inventoryService
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', Item::class);

        $query = Item::query()
            ->with(['category', 'location', 'activeAssignment'])
            ->orderByDesc('id');

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('q')) {
            $q = '%'.$request->string('q').'%';
            $query->where(function ($sub) use ($q) {
                $sub->where('name', 'like', $q)
                    ->orWhere('serial_number', 'like', $q)
                    ->orWhere('model_number', 'like', $q);
            });
        }

        return ItemResource::collection($query->paginate(20));
    }

    public function store(StoreItemRequest $request): JsonResponse
    {
        $this->authorize('create', Item::class);

        $item = DB::transaction(function () use ($request) {
            $data = $request->validated();
            $data['status'] = $data['status'] ?? ItemStatus::InStock;

            $item = Item::create($data);

            $this->inventoryService->recordMovement(
                $item,
                MovementType::StockIn,
                $request->user(),
                ['reason' => __('Initial stock in')]
            );

            return $item->load(['category', 'location', 'activeAssignment']);
        });

        return ItemResource::make($item)->response()->setStatusCode(201);
    }

    public function show(Item $item): ItemResource
    {
        $this->authorize('view', $item);

        return ItemResource::make(
            $item->load(['category', 'location', 'activeAssignment', 'stockMovements.user'])
        );
    }

    public function update(UpdateItemRequest $request, Item $item): ItemResource
    {
        $this->authorize('update', $item);

        $item->update($request->validated());

        return ItemResource::make($item->fresh()->load(['category', 'location', 'activeAssignment']));
    }

    public function destroy(Item $item): JsonResponse
    {
        $this->authorize('delete', $item);

        $item->delete();

        return response()->json(null, 204);
    }
}
