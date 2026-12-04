<?php

namespace App\Console\Commands;

use App\Models\SocialDraft;
use App\Services\Social\ReelVoiceFixService;
use Illuminate\Console\Command;

/**
 * Fallback for the automatic voice fix. It normally runs right after a render
 * uploads; if that was cut short (the web process ended early), it is still
 * marked pending, and this picks it up so the owner always gets the reel.
 */
class SocialReelsVoiceFix extends Command
{
    protected $signature = 'social:reels-voice-fix';

    protected $description = 'Finish automatic voice fixes that did not run after a render';

    public function handle(ReelVoiceFixService $fixer): int
    {
        $drafts = SocialDraft::where('status', SocialDraft::STATUS_READY)
            ->where('rendered_at', '<', now()->subMinutes(5))
            ->whereNotNull('voice_fix')
            ->get()
            ->filter(fn (SocialDraft $d) => ($d->voice_fix['status'] ?? null) === 'pending');

        foreach ($drafts as $draft) {
            $fixer->run($draft);
            $this->line("Voice fix ran for reel #{$draft->id}");
        }

        return self::SUCCESS;
    }
}
