<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SocialDraft;
use App\Models\SocialStudioSettings;

/**
 * Read-only view of reels for checking renders from outside the admin: the
 * script, both pronunciation lists, the Voice check and the video link.
 * Never returns tokens or the voice sample. Guarded by the review key.
 */
class ReelReviewController extends Controller
{
    public function index()
    {
        $drafts = SocialDraft::with('blogPost:id,title')->latest('id')->limit(20)->get();

        return response()->json($drafts->map(fn (SocialDraft $d) => [
            'id'          => $d->id,
            'title'       => $d->blogPost?->title,
            'status'      => $d->status,
            'created_at'  => $d->created_at?->toIso8601String(),
            'rendered_at' => $d->rendered_at?->toIso8601String(),
            'red_words'   => $d->redWordCount(),
            'voice_fix'   => $d->voice_fix['status'] ?? null,
        ])->values());
    }

    public function show(SocialDraft $draft)
    {
        $settings = SocialStudioSettings::instance();

        return response()->json([
            'id'                     => $draft->id,
            'title'                  => $draft->blogPost?->title,
            'status'                 => $draft->status,
            'created_at'             => $draft->created_at?->toIso8601String(),
            'render_requested_at'    => $draft->render_requested_at?->toIso8601String(),
            'rendered_at'            => $draft->rendered_at?->toIso8601String(),
            'duration_seconds'       => $draft->duration_seconds,
            'error'                  => $draft->error,
            'scenes'                 => $draft->scenes(),
            'pronunciations'         => $draft->pronunciations(),
            'global_pronunciations'  => $settings->pronunciationList(),
            'voice'                  => $settings->voiceParams(),
            'red_words'              => $draft->redWordCount(),
            'render_report'          => $draft->render_report,
            'voice_fix'              => $draft->voice_fix,
            'voice_fix_round'        => $draft->voice_fix_round,
            'video_url'              => $this->absolute($draft->videoUrl()),
            'cover_url'              => $this->absolute($draft->coverUrl()),
        ]);
    }

    private function absolute(?string $url): ?string
    {
        return $url === null || preg_match('#^https?://#', $url) ? $url : url($url);
    }
}
