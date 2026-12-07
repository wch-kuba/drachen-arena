<?php

namespace App\Http\Middleware;

use App\Models\Device;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Bearer token → the device and its player. 401 tells the app to register again. */
class AuthenticateDevice
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();
        $device = $token ? Device::with('player')->where('token_hash', Device::hashToken($token))->first() : null;
        if (! $device) {
            return response()->json(['error' => 'unauthenticated'], 401);
        }
        if (! $device->last_seen_at || $device->last_seen_at->lt(now()->subMinutes(5))) {
            $device->forceFill([
                'last_seen_at' => now(),
                'user_agent' => mb_substr((string) $request->userAgent(), 0, 255),
            ])->save();
        }
        $request->attributes->set('device', $device);

        return $next($request);
    }
}
