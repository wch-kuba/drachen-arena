<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Player extends Model
{
    protected $fillable = ['child_name', 'login', 'password'];

    protected $hidden = ['password'];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'synced_at' => 'datetime',
        ];
    }

    public function devices(): HasMany
    {
        return $this->hasMany(Device::class);
    }

    /** Logins are matched without case, so a child can type "Leo" or "leo". */
    public function setLoginAttribute(?string $value): void
    {
        $value = mb_strtolower(trim((string) $value));
        $this->attributes['login'] = $value === '' ? null : $value;
    }

    /**
     * Store the app's state (decoded with objects kept, so `{}` stays `{}`) and refresh
     * the copies the panel shows.
     */
    public function putState(object $state): void
    {
        $profile = $state->profile ?? null;
        $this->state = json_encode($state, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $this->schema = (int) ($state->schema ?? 0);
        $this->rev = $this->rev + 1;
        $this->crystals = max(0, (int) ($profile->crystals ?? 0));
        $this->dragons = is_array($profile->dragons ?? null) ? count($profile->dragons) : 0;
        $name = is_string($profile->childName ?? null) ? mb_substr(trim($profile->childName), 0, 40) : '';
        if ($name !== '') {
            $this->child_name = $name;
        }
        $this->synced_at = now();
    }

    public function stateObject(): ?object
    {
        return $this->state === null ? null : json_decode($this->state);
    }
}
