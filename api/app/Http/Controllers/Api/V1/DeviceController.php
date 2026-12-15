<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\DeviceResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class DeviceController extends Controller
{
    /**
     * GET /api/v1/devices
     * Daftar perangkat milik user yang login (dari login berbasis token).
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $devices = $request->user()
            ->devices()
            ->orderByDesc('last_active_at')
            ->get();

        return DeviceResource::collection($devices);
    }
}
