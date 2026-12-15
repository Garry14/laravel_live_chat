<?php

use App\Http\Controllers\Api\V1\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.v1.')->group(function () {

    // POST /api/v1/users — registrasi, maksimal 10 request per menit per IP.
    Route::post('/users', [UserController::class, 'store'])
        ->middleware('throttle:10,1')
        ->name('users.store');

    // Endpoint yang butuh login.
    Route::middleware(['auth:sanctum', 'throttle:60,1'])->group(function () {
        // GET /api/v1/users — daftar user (pagination).
        Route::get('/users', [UserController::class, 'index'])
            ->name('users.index');
    });
});
