<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * The public site is dark by default. A visitor without a saved choice gets
 * dark whatever their OS setting; a saved choice (localStorage.theme) wins.
 * The class is server-rendered and re-applied by an inline script before the
 * stylesheet, so there is no flash of light mode.
 */
class ThemeDefaultTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_layout_renders_dark_before_any_script_runs(): void
    {
        $html = $this->get('/privacy')->assertOk()->getContent();

        $this->assertMatchesRegularExpression('/<html[^>]*class="dark"/', $html);
    }

    public function test_inline_theme_script_defaults_to_dark_and_ignores_os_setting(): void
    {
        $html = $this->get('/privacy')->assertOk()->getContent();

        $scriptStart = strpos($html, "localStorage.getItem('theme')");
        $cssLink = strpos($html, 'rel="stylesheet"');
        $this->assertNotFalse($scriptStart, 'Inline theme script is missing.');
        $this->assertNotFalse($cssLink);
        $this->assertLessThan($cssLink, $scriptStart, 'Theme script must run before the stylesheet loads.');

        $this->assertStringContainsString("saved !== 'light'", $html);
        $this->assertStringNotContainsString('prefers-color-scheme', $html);
    }

    public function test_alpine_toggle_does_not_follow_the_os_setting(): void
    {
        $js = file_get_contents(resource_path('js/app.js'));

        $this->assertStringNotContainsString('prefers-color-scheme', $js);
        $this->assertStringContainsString("readSavedTheme() !== 'light'", $js);
    }

    public function test_missing_pages_use_the_branded_404(): void
    {
        $html = $this->get('/this-page-does-not-exist')->assertNotFound()->getContent();

        $this->assertStringContainsString('Page not', $html);
        $this->assertStringContainsString('Back to Home', $html);
        $this->assertMatchesRegularExpression('/<html[^>]*class="dark"/', $html);
        $this->assertStringContainsString('noindex', $html);
    }
}
