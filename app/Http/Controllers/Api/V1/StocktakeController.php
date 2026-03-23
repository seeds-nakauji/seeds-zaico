<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\MovementType;
use App\Enums\StocktakeStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\StocktakeLineResource;
use App\Http\Resources\StocktakeResource;
use App\Models\Stocktake;
use App\Models\StocktakeLine;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StocktakeController extends Controller
{
    public function __construct(
        protected InventoryService $inventoryService
    ) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', Stocktake::class);

        return StocktakeResource::collection(
            Stocktake::query()->with('lines')->orderByDesc('id')->paginate(15)
        );
    }

    public function store(Request $request): JsonResponse
    {
        $this->authorize('create', Stocktake::class);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        $stocktake = Stocktake::create([
            'name' => $data['name'],
            'status' => StocktakeStatus::Open,
            'user_id' => $request->user()->id,
        ]);

        return StocktakeResource::make($stocktake)->response()->setStatusCode(201);
    }

    public function show(Stocktake $stocktake): StocktakeResource
    {
        $this->authorize('view', $stocktake);

        return StocktakeResource::make($stocktake->load(['lines.item']));
    }

    public function addLines(Request $request, Stocktake $stocktake): JsonResponse
    {
        $this->authorize('update', $stocktake);

        if ($stocktake->status !== StocktakeStatus::Open) {
            throw ValidationException::withMessages(['stocktake' => [__('Stocktake is not open.')]]);
        }

        $data = $request->validate([
            'item_ids' => ['required', 'array', 'min:1'],
            'item_ids.*' => ['integer', 'exists:items,id'],
        ]);

        DB::transaction(function () use ($stocktake, $data) {
            foreach ($data['item_ids'] as $itemId) {
                StocktakeLine::query()->firstOrCreate(
                    [
                        'stocktake_id' => $stocktake->id,
                        'item_id' => $itemId,
                    ],
                    [
                        'expected_quantity' => 1,
                    ]
                );
            }
        });

        return StocktakeResource::make($stocktake->fresh()->load('lines.item'))->response();
    }

    public function updateLine(Request $request, Stocktake $stocktake, StocktakeLine $line): JsonResponse
    {
        $this->authorize('update', $stocktake);

        if ($line->stocktake_id !== $stocktake->id) {
            abort(404);
        }

        if ($stocktake->status !== StocktakeStatus::Open) {
            throw ValidationException::withMessages(['stocktake' => [__('Stocktake is not open.')]]);
        }

        $data = $request->validate([
            'counted_quantity' => ['required', 'integer', 'min:0'],
            'note' => ['nullable', 'string'],
        ]);

        $line->update($data);

        return response()->json(['data' => new StocktakeLineResource($line->load('item'))]);
    }

    public function close(Request $request, Stocktake $stocktake): StocktakeResource
    {
        $this->authorize('update', $stocktake);

        if ($stocktake->status !== StocktakeStatus::Open) {
            throw ValidationException::withMessages(['stocktake' => [__('Stocktake is not open.')]]);
        }

        DB::transaction(function () use ($request, $stocktake) {
            $stocktake->load('lines.item');

            foreach ($stocktake->lines as $line) {
                if ($line->counted_quantity === null) {
                    throw ValidationException::withMessages([
                        'lines' => [__('All lines must have counted_quantity before closing.')],
                    ]);
                }

                $expected = $line->expected_quantity;
                $counted = $line->counted_quantity;
                if ($counted !== $expected) {
                    $item = $line->item;
                    $this->inventoryService->recordMovement(
                        $item,
                        MovementType::StocktakeAdjust,
                        $request->user(),
                        [
                            'reason' => __('Stocktake adjustment'),
                            'meta' => [
                                'stocktake_id' => $stocktake->id,
                                'expected' => $expected,
                                'counted' => $counted,
                            ],
                        ]
                    );
                }
            }

            $stocktake->update([
                'status' => StocktakeStatus::Closed,
                'closed_at' => now(),
            ]);
        });

        return StocktakeResource::make($stocktake->fresh()->load('lines.item'));
    }
}
