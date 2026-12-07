<?php

use App\Http\Controllers\SyncController;
use App\Http\Middleware\AuthenticateDevice;
use Illuminate\Support\Facades\Route;

Route::post('/register', [SyncController::class, 'register'])->middleware('throttle:30,60');
Route::post('/login', [SyncController::class, 'login'])->middleware('throttle:30,10');

Route::middleware([AuthenticateDevice::class, 'throttle:120,1'])->group(function () {
    Route::get('/state', [SyncController::class, 'show']);
    Route::put('/state', [SyncController::class, 'update']);
});
