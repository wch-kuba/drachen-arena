<?php

namespace App\Filament\Resources\Players\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;

class PlayersTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('child_name')->label('Child name')->searchable()->placeholder('not set yet'),
                TextColumn::make('login')->searchable()->placeholder('no login yet'),
                TextColumn::make('crystals')->numeric()->sortable(),
                TextColumn::make('dragons')->numeric()->sortable(),
                TextColumn::make('devices_count')->counts('devices')->label('Devices'),
                TextColumn::make('synced_at')->label('Last save')->since()->sortable()->placeholder('never'),
                TextColumn::make('created_at')->label('Registered')->dateTime()->sortable(),
            ])
            ->filters([
                TernaryFilter::make('login')
                    ->label('Login')
                    ->nullable()
                    ->trueLabel('Has a login')
                    ->falseLabel('No login yet'),
            ])
            ->recordActions([
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
