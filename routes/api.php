<?php

use App\Http\Controllers\Api\V1\AssignmentController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\ItemController;
use App\Http\Controllers\Api\V1\ItemCsvController;
use App\Http\Controllers\Api\V1\ItemMovementController;
use App\Http\Controllers\Api\V1\LocationController;
use App\Http\Controllers\Api\V1\MovementController;
use App\Http\Controllers\Api\V1\StocktakeController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/user', fn (Request $request) => $request->user());

        Route::get('/dashboard/summary', [DashboardController::class, 'summary']);

        Route::get('/categories', [CategoryController::class, 'index']);
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::get('/locations', [LocationController::class, 'index']);
        Route::post('/locations', [LocationController::class, 'store']);

        Route::get('/items/export', [ItemCsvController::class, 'export']);
        Route::post('/items/import', [ItemCsvController::class, 'import']);

        Route::post('/items/{item}/movements', [ItemMovementController::class, 'store']);
        Route::apiResource('items', ItemController::class);

        Route::get('/movements', [MovementController::class, 'index']);

        Route::apiResource('assignments', AssignmentController::class)->only(['index', 'store', 'show', 'update']);

        Route::apiResource('stocktakes', StocktakeController::class)->only(['index', 'store', 'show']);
        Route::post('/stocktakes/{stocktake}/lines', [StocktakeController::class, 'addLines']);
        Route::patch('/stocktakes/{stocktake}/lines/{line}', [StocktakeController::class, 'updateLine']);
        Route::post('/stocktakes/{stocktake}/close', [StocktakeController::class, 'close']);
    });
});
