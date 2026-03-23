<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\ItemStatus;
use App\Enums\MovementType;
use App\Http\Controllers\Controller;
use App\Http\Requests\ImportItemsCsvRequest;
use App\Models\Category;
use App\Models\Item;
use App\Models\Location;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ItemCsvController extends Controller
{
    public function __construct(
        protected InventoryService $inventoryService
    ) {}

    public function export()
    {
        $this->authorize('viewAny', Item::class);

        $filename = 'items-'.now()->format('Y-m-d').'.csv';

        return response()->streamDownload(function () {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'name',
                'model_number',
                'serial_number',
                'category',
                'location',
                'status',
                'assignee_name',
                'notes',
                'acquired_at',
            ]);

            Item::query()->with(['category', 'location', 'activeAssignment.user'])->orderBy('id')->chunk(500, function ($items) use ($out) {
                foreach ($items as $item) {
                    $assignee = $item->activeAssignment?->assignee_name
                        ?? $item->activeAssignment?->user?->name;

                    fputcsv($out, [
                        $item->name,
                        $item->model_number,
                        $item->serial_number,
                        $item->category?->name,
                        $item->location?->name,
                        $item->status->value,
                        $assignee,
                        $item->notes,
                        $item->acquired_at?->format('Y-m-d'),
                    ]);
                }
            });

            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function import(ImportItemsCsvRequest $request): JsonResponse
    {
        $this->authorize('create', Item::class);

        $path = $request->file('file')->getRealPath();
        $handle = fopen($path, 'r');
        if ($handle === false) {
            return response()->json(['message' => 'Could not read file'], 422);
        }

        $header = fgetcsv($handle);
        if (! $header) {
            fclose($handle);

            return response()->json(['message' => 'Empty file'], 422);
        }

        $header = array_map(fn ($h) => strtolower(trim((string) $h)), $header);

        $aliases = [
            '品名' => 'name',
            'model' => 'model_number',
            '型番' => 'model_number',
            'シリアル' => 'serial_number',
            'serial' => 'serial_number',
            'カテゴリ' => 'category',
            'category' => 'category',
            '保管場所' => 'location',
            'place' => 'location',
            'ステータス' => 'status',
            '利用者' => 'assignee_name',
            '備考' => 'notes',
            'memo' => 'notes',
        ];

        $normalized = [];
        foreach ($header as $i => $col) {
            $normalized[$i] = $aliases[$col] ?? $col;
        }

        $errors = [];
        $imported = 0;
        $rowNum = 1;

        DB::beginTransaction();

        try {
            while (($row = fgetcsv($handle)) !== false) {
                $rowNum++;
                if (count(array_filter($row, fn ($v) => $v !== null && $v !== '')) === 0) {
                    continue;
                }

                $data = [];
                foreach ($normalized as $i => $key) {
                    $data[$key] = isset($row[$i]) ? trim((string) $row[$i]) : null;
                }

                if (empty($data['name'])) {
                    $errors[] = ['row' => $rowNum, 'message' => 'name is required'];

                    continue;
                }

                $categoryId = null;
                if (! empty($data['category'])) {
                    $cat = Category::query()->firstOrCreate(
                        ['name' => $data['category']],
                        ['slug' => Str::slug($data['category']).'-'.Str::random(6)]
                    );
                    $categoryId = $cat->id;
                }

                $locationId = null;
                if (! empty($data['location'])) {
                    $loc = Location::query()->firstOrCreate(
                        ['name' => $data['location']],
                        ['code' => null]
                    );
                    $locationId = $loc->id;
                }

                $status = ItemStatus::InStock;
                if (! empty($data['status'])) {
                    $status = ItemStatus::tryFrom($data['status']) ?? ItemStatus::tryFrom(strtolower($data['status'])) ?? ItemStatus::InStock;
                }

                $payload = [
                    'name' => $data['name'],
                    'model_number' => $data['model_number'] ?: null,
                    'serial_number' => $data['serial_number'] ?: null,
                    'category_id' => $categoryId,
                    'location_id' => $locationId,
                    'status' => $status,
                    'notes' => $data['notes'] ?? null,
                ];

                if (! empty($data['serial_number'])) {
                    $item = Item::query()->updateOrCreate(
                        ['serial_number' => $data['serial_number']],
                        $payload
                    );
                } else {
                    $item = Item::query()->create($payload);
                }

                if ($item->wasRecentlyCreated) {
                    $this->inventoryService->recordMovement(
                        $item,
                        MovementType::StockIn,
                        $request->user(),
                        ['reason' => __('CSV import')]
                    );
                }

                $imported++;
            }

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            fclose($handle);
            throw $e;
        }

        fclose($handle);

        return response()->json([
            'data' => [
                'imported' => $imported,
                'errors' => $errors,
            ],
        ]);
    }
}
