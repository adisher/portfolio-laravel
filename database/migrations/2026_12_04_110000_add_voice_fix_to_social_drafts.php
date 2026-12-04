<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The automatic voice fix: after a render with red words, the AI sorts them
 * (false alarm, mispronounced, slip), fixes this reel's pronunciations and
 * renders once more. `voice_fix` keeps what it decided; `voice_fix_round`
 * stops it from looping.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('social_drafts', function (Blueprint $table) {
            $table->json('voice_fix')->nullable()->after('render_report');
            $table->unsignedTinyInteger('voice_fix_round')->default(0)->after('voice_fix');
        });
    }

    public function down(): void
    {
        Schema::table('social_drafts', function (Blueprint $table) {
            $table->dropColumn(['voice_fix', 'voice_fix_round']);
        });
    }
};
