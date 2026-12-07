<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('players', function (Blueprint $table) {
            $table->id();
            // Typed by the child in the app; copied from the saved state on every sync.
            $table->string('child_name')->default('');
            // Set by the admin in the panel. A player without a login can only be reached
            // from the device that registered it.
            $table->string('login')->nullable()->unique();
            $table->string('password')->nullable();
            // The app's saved state as raw JSON ({schema, profile, progress, parentItems}).
            // Opaque to the server; the columns below are copies for the panel.
            $table->longText('state')->nullable();
            $table->unsignedInteger('schema')->default(0);
            // Goes up by one on every accepted save. Devices send the rev they built on.
            $table->unsignedInteger('rev')->default(0);
            $table->unsignedInteger('crystals')->default(0);
            $table->unsignedInteger('dragons')->default(0);
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('players');
    }
};
