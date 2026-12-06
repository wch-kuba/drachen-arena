<?php

namespace App\Http\Controllers;

use App\Models\Device;
use App\Models\Player;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;

/**
 * The game's sync API. The server keeps one saved state per player and never looks inside
 * it beyond a few copies for the panel; merging two states is the app's job.
 *
 *   POST /api/register  a device introduces itself → a player without a login
 *   POST /api/login     login + password (set in the panel) → the device joins that player
 *   GET  /api/state     the saved state, unless the device already has this rev
 *   PUT  /api/state     save, if the device built on the current rev (else 409 + current)
 */
class SyncController extends Controller
{
    /** Bigger than any real state (a full one is ~50 KB). */
    private const MAX_BODY = 512 * 1024;

    public function register(Request $request): JsonResponse
    {
        $body = $this->body($request);
        $deviceId = $this->deviceId($body);
        $state = $this->state($body, required: false);

        $device = Device::with('player')->where('device_id', $deviceId)->first();
        if ($device) {
            // Known device (e.g. the first answer got lost): same player, new token.
            $token = $device->rotateToken();
            $device->save();

            return $this->session($device->player, $token);
        }

        [$player, $token] = DB::transaction(function () use ($body, $deviceId, $state, $request) {
            $player = new Player;
            $player->child_name = is_string($body->childName ?? null) ? mb_substr(trim($body->childName), 0, 40) : '';
            if ($state) {
                $player->putState($state);
            }
            $player->save();

            $device = new Device(['device_id' => $deviceId, 'user_agent' => mb_substr((string) $request->userAgent(), 0, 255)]);
            $device->player()->associate($player);
            $device->last_seen_at = now();
            $token = $device->rotateToken();
            $device->save();

            return [$player, $token];
        });

        return $this->session($player, $token, 201);
    }

    public function login(Request $request): JsonResponse
    {
        $body = $this->body($request);
        $deviceId = $this->deviceId($body);
        $login = mb_strtolower(trim(is_string($body->login ?? null) ? $body->login : ''));
        $password = is_string($body->password ?? null) ? $body->password : '';

        $key = 'login:'.$request->ip().'|'.$login;
        if (RateLimiter::tooManyAttempts($key, 8)) {
            return response()->json(['error' => 'throttled'], 429);
        }

        $player = $login === '' ? null : Player::where('login', $login)->first();
        if (! $player || ! $player->password || ! Hash::check($password, $player->password)) {
            RateLimiter::hit($key, 300);

            return response()->json(['error' => 'credentials'], 401);
        }
        RateLimiter::clear($key);

        $token = DB::transaction(function () use ($player, $deviceId, $request) {
            $device = Device::firstOrNew(['device_id' => $deviceId]);
            $old = $device->exists ? $device->player : null;
            $device->player()->associate($player);
            $device->user_agent = mb_substr((string) $request->userAgent(), 0, 255);
            $device->last_seen_at = now();
            $token = $device->rotateToken();
            $device->save();

            // The record this device made for itself before the login is now unreachable;
            // the device still holds that state and merges it into the account.
            if ($old && ! $old->is($player) && $old->login === null && ! $old->devices()->exists()) {
                $old->delete();
            }

            return $token;
        });

        return $this->session($player, $token, 200, withState: true);
    }

    public function show(Request $request): JsonResponse
    {
        $player = $this->player($request);
        $out = ['rev' => $player->rev, 'hasLogin' => $player->login !== null];
        if ((int) $request->query('rev', -1) !== $player->rev) {
            $out['state'] = $player->stateObject();
        }

        return response()->json($out);
    }

    public function update(Request $request): JsonResponse
    {
        $body = $this->body($request);
        $state = $this->state($body, required: true);
        $baseRev = is_int($body->baseRev ?? null) ? $body->baseRev : -1;
        $id = $this->player($request)->id;

        return DB::transaction(function () use ($id, $state, $baseRev) {
            $player = Player::lockForUpdate()->findOrFail($id);
            if ($baseRev !== $player->rev) {
                // Another device saved in between: the app merges and tries again.
                return response()->json(['error' => 'conflict', 'rev' => $player->rev, 'state' => $player->stateObject()], 409);
            }
            $player->putState($state);
            $player->save();

            return response()->json(['rev' => $player->rev]);
        });
    }

    private function session(Player $player, string $token, int $status = 200, bool $withState = false): JsonResponse
    {
        $out = ['token' => $token, 'rev' => $player->rev, 'hasLogin' => $player->login !== null];
        if ($withState) {
            $out['state'] = $player->stateObject();
        }

        return response()->json($out, $status);
    }

    private function player(Request $request): Player
    {
        return $request->attributes->get('device')->player;
    }

    /** The JSON body with objects kept as objects, so an empty `{}` is saved as `{}`. */
    private function body(Request $request): object
    {
        $raw = $request->getContent();
        abort_if(strlen($raw) > self::MAX_BODY, 413, 'too large');
        $body = json_decode($raw);
        abort_unless(is_object($body), 422, 'body must be a JSON object');

        return $body;
    }

    private function deviceId(object $body): string
    {
        $id = $body->deviceId ?? null;
        abort_unless(is_string($id) && preg_match('/^[A-Za-z0-9-]{16,64}$/', $id) === 1, 422, 'bad deviceId');

        return $id;
    }

    private function state(object $body, bool $required): ?object
    {
        $state = $body->state ?? null;
        if ($state === null && ! $required) {
            return null;
        }
        abort_unless(
            is_object($state)
            && is_int($state->schema ?? null)
            && is_object($state->profile ?? null)
            && is_object($state->progress ?? null),
            422,
            'bad state',
        );

        return $state;
    }
}
