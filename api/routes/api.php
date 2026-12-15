<?php

use App\Http\Controllers\Api\V1\AttachmentController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\DeviceController;
use App\Http\Controllers\Api\V1\MessageController;
use App\Http\Controllers\Api\V1\RoomController;
use App\Http\Controllers\Api\V1\RoomReadController;
use App\Http\Controllers\Api\V1\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.v1.')->group(function () {

    // ---------- Publik ----------
    Route::post('/users', [UserController::class, 'store'])
        ->middleware('throttle:register')
        ->name('users.store');

    Route::post('/auth/login', [AuthController::class, 'login'])
        ->middleware('throttle:login')
        ->name('auth.login');

    // ---------- Harus login ----------
    Route::middleware(['auth:sanctum', 'throttle:api'])->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout'])->name('auth.logout');
        Route::get('/auth/me', [AuthController::class, 'me'])->name('auth.me');

        Route::get('/users', [UserController::class, 'index'])->name('users.index');

        Route::get('/rooms', [RoomController::class, 'index'])->name('rooms.index');
        Route::post('/rooms', [RoomController::class, 'store'])
            ->middleware('throttle:rooms')
            ->name('rooms.store');
        Route::get('/rooms/{room}', [RoomController::class, 'show'])->name('rooms.show');

        Route::get('/rooms/{room}/messages', [MessageController::class, 'index'])->name('rooms.messages.index');
        Route::post('/rooms/{room}/read', RoomReadController::class)->name('rooms.read');

        Route::post('/messages', [MessageController::class, 'store'])
            ->middleware('throttle:messages')
            ->name('messages.store');

        Route::get('/attachments/{attachment}', [AttachmentController::class, 'show'])->name('attachments.show');

        Route::get('/devices', [DeviceController::class, 'index'])->name('devices.index');
    });
});
