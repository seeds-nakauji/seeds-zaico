<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\AssignmentStatus;
use App\Enums\ItemStatus;
use App\Enums\MovementType;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAssignmentRequest;
use App\Http\Requests\UpdateAssignmentRequest;
use App\Http\Resources\AssignmentResource;
use App\Models\Assignment;
use App\Models\Item;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AssignmentController extends Controller
{
    public function __construct(
        protected InventoryService $inventoryService
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', Assignment::class);

        $query = Assignment::query()
            ->with(['item', 'user'])
            ->orderByDesc('id');

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        return AssignmentResource::collection($query->paginate(25));
    }

    public function store(StoreAssignmentRequest $request): JsonResponse
    {
        $this->authorize('create', Assignment::class);

        $item = Item::query()->findOrFail($request->integer('item_id'));

        if ($item->activeAssignment()->exists()) {
            throw ValidationException::withMessages([
                'item_id' => [__('This item already has an active assignment.')],
            ]);
        }

        if (! in_array($item->status, [ItemStatus::InStock, ItemStatus::Maintenance], true)) {
            throw ValidationException::withMessages([
                'item_id' => [__('Item must be in stock or maintenance to assign.')],
            ]);
        }

        $assignment = DB::transaction(function () use ($request, $item) {
            $assignment = Assignment::create([
                'item_id' => $item->id,
                'user_id' => $request->input('user_id'),
                'assignee_name' => $request->input('assignee_name'),
                'assigned_by' => $request->user()->id,
                'started_at' => $request->input('started_at') ?? now()->toDateString(),
                'due_at' => $request->input('due_at'),
                'status' => AssignmentStatus::Active,
                'notes' => $request->input('notes'),
            ]);

            $item->update(['status' => ItemStatus::Loaned]);

            $this->inventoryService->recordMovement(
                $item,
                MovementType::Loan,
                $request->user(),
                [
                    'reason' => __('Loan to user'),
                    'meta' => [
                        'assignment_id' => $assignment->id,
                    ],
                ]
            );

            return $assignment->load(['item', 'user']);
        });

        return AssignmentResource::make($assignment)->response()->setStatusCode(201);
    }

    public function show(Assignment $assignment): AssignmentResource
    {
        $this->authorize('view', $assignment);

        return AssignmentResource::make($assignment->load(['item', 'user']));
    }

    public function update(UpdateAssignmentRequest $request, Assignment $assignment): AssignmentResource
    {
        $this->authorize('update', $assignment);

        if ($request->boolean('return')) {
            DB::transaction(function () use ($request, $assignment) {
                $assignment->update([
                    'returned_at' => now(),
                    'status' => AssignmentStatus::Returned,
                ]);

                $item = $assignment->item;
                $item->update(['status' => ItemStatus::InStock]);

                $this->inventoryService->recordMovement(
                    $item,
                    MovementType::LoanReturn,
                    $request->user(),
                    [
                        'reason' => __('Return from loan'),
                        'meta' => ['assignment_id' => $assignment->id],
                    ]
                );
            });
        } else {
            $assignment->update($request->only(['due_at', 'notes']));
        }

        return AssignmentResource::make($assignment->fresh()->load(['item', 'user']));
    }
}
