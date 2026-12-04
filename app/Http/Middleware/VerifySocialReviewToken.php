<?php

namespace App\Http\Middleware;

use App\Models\SocialStudioSettings;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Guards the read-only reel review API. The key is made in Studio settings
 * and only its SHA-256 hash is stored. Timing-safe, and fails shut when no
 * key exists.
 */
class VerifySocialReviewToken
{
    public function handle(Request $request, Closure $next): Response
    {
        $expected = SocialStudioSettings::instance()->review_token_hash;

        if (empty($expected)) {
            return response()->json(['message' => 'Review API is not enabled.'], 503);
        }

        $provided = $request->bearerToken();

        if (! is_string($provided) || ! hash_equals($expected, hash('sha256', $provided))) {
            return response()->json(['message' => 'Invalid or missing review key.'], 401);
        }

        return $next($request);
    }
}
