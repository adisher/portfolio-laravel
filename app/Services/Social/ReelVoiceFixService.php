<?php

namespace App\Services\Social;

use App\Models\SocialDraft;
use App\Models\SocialStudioSettings;
use App\Services\AiContentService;
use Illuminate\Support\Facades\Log;

/**
 * The automatic voice fix. After a render whose speech check marked words
 * red, the AI sorts each one: a false alarm (the recogniser wrote it
 * differently), mispronounced (fix this reel's pronunciation list) or a slip
 * (another take usually fixes it). If anything changed, or there were slips,
 * the reel is rendered once more before the owner is emailed. One automatic
 * round per render the owner starts, so it can never loop.
 *
 * Only this reel's own list is changed; the global list is never touched
 * here (it still grows only when the owner approves a reel).
 */
class ReelVoiceFixService
{
    public function __construct(
        private AiContentService $ai,
        private ReelDraftService $reels,
        private GithubRenderClient $github,
    ) {}

    /** Should this freshly rendered reel get an automatic fix round? */
    public function wanted(SocialDraft $draft): bool
    {
        return $draft->voice_fix_round === 0
            && $draft->redWordCount() > 0
            && $this->ai->isEnabled();
    }

    /** Run the fix. Always ends with either a new render or the review email. */
    public function run(SocialDraft $draft): void
    {
        $draft->refresh();
        if (($draft->voice_fix['status'] ?? null) !== 'pending' || $draft->status !== SocialDraft::STATUS_READY) {
            return;
        }

        try {
            $result = $this->decide($draft);
        } catch (\Throwable $e) {
            Log::error("Reel #{$draft->id} voice fix failed: " . $e->getMessage());
            $result = null;
        }

        if ($result === null) {
            $draft->update(['voice_fix' => ['status' => 'failed', 'at' => now()->toIso8601String()]]);
            $this->reels->notifyReady($draft);

            return;
        }

        $changed = $result['added'] || $result['removed'];
        $slips   = collect($result['verdicts'])->contains('verdict', 'slip');
        $rerender = ($changed || $slips) && SocialStudioSettings::instance()->readyToRender();

        $draft->update([
            'script'          => ['pronunciations' => $result['pronunciations']] + $draft->script,
            'voice_fix'       => [
                'status'   => $rerender ? 'rerendering' : 'done',
                'at'       => now()->toIso8601String(),
                'red'      => $draft->redWordCount(),
                'verdicts' => $result['verdicts'],
                'added'    => $result['added'],
                'removed'  => $result['removed'],
                'skipped'  => $result['skipped'],
            ],
            'voice_fix_round' => 1,
        ]);

        if ($rerender) {
            try {
                $this->github->dispatchRender($draft->id);
                $this->reels->markRenderRequested($draft, automatic: true);

                return;
            } catch (\Throwable $e) {
                Log::error("Reel #{$draft->id} automatic re-render failed to start: " . $e->getMessage());
                $draft->update(['voice_fix' => ['status' => 'done', 'rerender_error' => $e->getMessage()] + $draft->voice_fix]);
            }
        }

        $this->reels->notifyReady($draft);
    }

    /**
     * Ask the AI, then apply its answer to this reel's list with guards:
     * entries only for words in the script, never for settled global words.
     */
    public function decide(SocialDraft $draft): ?array
    {
        $lines = collect($draft->render_report['scenes'] ?? [])
            ->map(fn ($s) => [
                'scene'  => $s['scene'] ?? 0,
                'script' => $s['script'] ?? '',
                'spoken' => $s['spoken'] ?? '',
                'heard'  => $s['heard'] ?? '',
                'red'    => collect($s['words'] ?? [])->where('ok', false)->pluck('text')->all(),
            ])
            ->filter(fn ($l) => $l['red'])
            ->values()
            ->all();
        if (! $lines) {
            return null;
        }

        $settings = SocialStudioSettings::instance();
        $settled  = $settings->settledWords();
        $current  = $draft->pronunciations();

        $answer = $this->ai->reviewReelVoice($lines, $current, $settings->pronunciationList(), $draft->blog_post_id);
        if ($answer === null) {
            return null;
        }

        $script  = mb_strtolower(collect($draft->scenes())->pluck('voice_line')->implode(' '));
        $skipped = [];

        $remove  = collect($answer['remove'])->map(fn ($w) => mb_strtolower(trim((string) $w)))->filter()->flip();
        $removed = [];
        $kept    = [];
        foreach ($current as $p) {
            if ($remove->has(mb_strtolower($p[0]))) {
                $removed[] = $p;
            } else {
                $kept[] = $p;
            }
        }

        $added = [];
        foreach ($this->reels->normalisePronunciations($answer['add']) as [$word, $say]) {
            $key = mb_strtolower($word);
            if (isset($settled[$key])) {
                $skipped[] = [$word, $say, 'already in your global list'];
            } elseif (! str_contains($script, $key)) {
                $skipped[] = [$word, $say, 'not in the script'];
            } elseif (mb_strtolower($say) === $key) {
                $skipped[] = [$word, $say, 'says the word unchanged'];
            } else {
                $kept = array_values(array_filter($kept, fn ($p) => mb_strtolower($p[0]) !== $key));
                $kept[] = [$word, $say];
                $added[] = [$word, $say];
            }
        }

        $verdicts = collect($answer['verdicts'])
            ->filter(fn ($v) => in_array($v['verdict'] ?? '', ['false_alarm', 'mispronounced', 'slip'], true))
            ->map(fn ($v) => [
                'scene'   => (int) ($v['scene'] ?? 0),
                'word'    => (string) ($v['word'] ?? ''),
                'verdict' => $v['verdict'],
                'note'    => (string) ($v['note'] ?? ''),
            ])
            ->values()
            ->all();

        return [
            'verdicts'       => $verdicts,
            'added'          => $added,
            'removed'        => $removed,
            'skipped'        => $skipped,
            'pronunciations' => array_values($kept),
        ];
    }
}
