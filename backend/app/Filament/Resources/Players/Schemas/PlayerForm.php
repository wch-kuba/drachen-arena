<?php

namespace App\Filament\Resources\Players\Schemas;

use App\Models\Device;
use App\Models\Player;
use Filament\Forms\Components\TextInput;
use Filament\Infolists\Components\TextEntry;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class PlayerForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Login')
                    ->description('Set both, then send them to the parent. With a login the child can open the same game on any device.')
                    ->columns(2)
                    ->schema([
                        TextInput::make('login')
                            ->maxLength(40)
                            ->rules(['nullable', 'alpha_dash:ascii', 'lowercase'])
                            ->unique(ignoreRecord: true)
                            ->helperText('Lowercase letters, digits, - and _. The app ignores case when the child types it.'),
                        TextInput::make('password')
                            ->password()
                            ->revealable()
                            ->minLength(6)
                            ->maxLength(72)
                            ->dehydrated(fn (?string $state): bool => filled($state))
                            ->helperText('Stored hashed. Leave empty to keep the current one.'),
                    ]),
                Section::make('Game')
                    ->columns(3)
                    ->schema([
                        TextEntry::make('child_name')->label('Child name')->placeholder('not set yet'),
                        TextEntry::make('crystals')->numeric(),
                        TextEntry::make('rounds')
                            ->state(fn (Player $record) => $record->stateObject()?->profile?->rounds ?? 0),
                        TextEntry::make('synced_at')->label('Last save')->since()->placeholder('never'),
                        TextEntry::make('rev')->label('Saves'),
                        TextEntry::make('created_at')->label('Registered')->dateTime(),
                        TextEntry::make('dragon_list')
                            ->label('Dragons')
                            ->state(fn (Player $record) => collect($record->stateObject()?->profile?->dragons ?? [])
                                ->map(fn (object $d) => sprintf('%s (%s, %s)', $d->name ?? '?', $d->kind ?? '?', $d->stage ?? '?'))
                                ->all())
                            ->listWithLineBreaks()
                            ->placeholder('none'),
                        TextEntry::make('lands')
                            ->label('Open lands')
                            ->state(fn (Player $record) => $record->stateObject()?->profile?->unlockedWorlds ?? [])
                            ->badge()
                            ->placeholder('none'),
                        TextEntry::make('device_list')
                            ->label('Devices')
                            ->state(fn (Player $record) => $record->devices
                                ->map(fn (Device $d) => sprintf(
                                    '%s… · %s · seen %s',
                                    substr($d->device_id, 0, 8),
                                    self::deviceName($d->user_agent),
                                    $d->last_seen_at?->diffForHumans() ?? 'never',
                                ))
                                ->all())
                            ->listWithLineBreaks()
                            ->placeholder('none'),
                    ]),
            ]);
    }

    /** A short guess from the user agent, enough to tell the iPad from the iPhone. */
    public static function deviceName(?string $ua): string
    {
        $ua = (string) $ua;

        return match (true) {
            str_contains($ua, 'iPhone') => 'iPhone',
            str_contains($ua, 'iPad') => 'iPad',
            str_contains($ua, 'Android') => 'Android',
            // iPadOS Safari reports itself as a Mac.
            str_contains($ua, 'Macintosh') => 'Mac or iPad',
            str_contains($ua, 'Windows') => 'Windows',
            default => 'unknown device',
        };
    }
}
