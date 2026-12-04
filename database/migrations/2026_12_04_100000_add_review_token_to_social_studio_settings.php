<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * A read-only key for looking at reels from outside the admin (scripts,
 * pronunciations, the Voice check and the video link), so renders can be
 * checked without logging in. Only its hash is stored.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('social_studio_settings', function (Blueprint $table) {
            $table->string('review_token_hash', 64)->nullable()->after('render_token_synced_at');
            $table->timestamp('review_token_created_at')->nullable()->after('review_token_hash');
        });
    }

    public function down(): void
    {
        Schema::table('social_studio_settings', function (Blueprint $table) {
            $table->dropColumn(['review_token_hash', 'review_token_created_at']);
        });
    }
};
