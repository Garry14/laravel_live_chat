<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Enums\UserStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\LoginRequest;
use App\Http\Resources\DeviceResource;
use App\Http\Resources\UserResource;
use App\Models\Device;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    /**
     * POST /api/v1/auth/login
     *
     * - SPA Next.js (domain stateful Sanctum): login via cookie session.
     *   Panggil GET /sanctum/csrf-cookie lebih dulu.
     * - Client lain (mobile/Postman): wajib kirim device_name,
     *   mendapat personal access token dan baris di tabel devices.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $data = $request->validated();

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => __('auth.failed'),
            ]);
        }

        if ($user->status !== UserStatus::Active) {
            throw ValidationException::withMessages([
                'email' => 'Akun ini tidak aktif.',
            ]);
        }

        $user->forceFill(['last_seen_at' => now()])->save();

        // Mode SPA (cookie session).
        if ($request->hasSession()) {
            Auth::guard('web')->login($user, $request->boolean('remember'));
            $request->session()->regenerate();

            return response()->json([
                'data' => (new UserResource($user))->withEmail(),
            ]);
        }

        // Mode token (mobile/integrasi).
        if (empty($data['device_name'])) {
            throw ValidationException::withMessages([
                'device_name' => 'device_name wajib diisi untuk login berbasis token.',
            ]);
        }

        $device = Device::firstOrCreate([
            'user_id' => $user->id,
            'device_name' => $data['device_name'],
            'device_type' => $data['device_type'] ?? 'web',
        ]);
        $device->forceFill(['last_active_at' => now()])->save();

        $minutes = config('sanctum.expiration');
        $expiresAt = $minutes ? now()->addMinutes((int) $minutes) : null;

        $token = $user->createToken($data['device_name'], ['*'], $expiresAt)->plainTextToken;


        return response()->json([
            'data' => [
                'user' => (new UserResource($user))->withEmail(),
                'device' => new DeviceResource($device),
                'token' => $token,
                'token_type' => 'Bearer',
                'expires_at' => $expiresAt?->toIso8601String(),
            ],
        ]);
    }

    /**
     * POST /api/v1/auth/logout
     */
    public function logout(Request $request): Response
    {
        $user = $request->user();
        $user->forceFill(['last_seen_at' => now()])->save();

        $token = $user->currentAccessToken();

        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        } else {
            Auth::guard('web')->logout();

            if ($request->hasSession()) {
                $request->session()->invalidate();
                $request->session()->regenerateToken();
            }
        }

        return response()->noContent();
    }

    /**
     * GET /api/v1/auth/me
     */
    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'data' => (new UserResource($request->user()))->withEmail(),
        ]);
    }
}
