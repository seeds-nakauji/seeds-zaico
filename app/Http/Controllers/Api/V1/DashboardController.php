<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\AssignmentStatus;
use App\Enums\ItemStatus;
use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\Item;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function summary(): JsonResponse
    {
        return response()->json([
            'data' => [
                'items_total' => Item::count(),
                'items_in_stock' => Item::where('status', ItemStatus::InStock)->count(),
                'items_loaned' => Item::where('status', ItemStatus::Loaned)->count(),
                'items_maintenance' => Item::where('status', ItemStatus::Maintenance)->count(),
                'items_retired' => Item::where('status', ItemStatus::Retired)->count(),
                'items_disposed' => Item::where('status', ItemStatus::Disposed)->count(),
                'overdue_assignments' => Assignment::query()
                    ->where('status', AssignmentStatus::Active)
                    ->whereNotNull('due_at')
                    ->whereDate('due_at', '<', now()->toDateString())
                    ->count(),
            ],
        ]);
    }
}
