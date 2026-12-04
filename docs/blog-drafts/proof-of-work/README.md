# Proof of Work drafts: building the reel pipeline

Five standalone posts about Social Studio reels, written 4 December 2026. Every figure comes from the commit history on `main` (including `a83d93a`, the automatic voice fix and de-esser retune), `docs/social-distribution-plan.md`, `video/pipeline/`, or the build session's measured results. The render times (25, 19 and 12 minutes) are the only figures from session notes alone. No script text, tokens, hostnames or email addresses are included.

| # | File | Title |
|---|---|---|
| 1 | `01-reel-pipeline-on-github-actions.md` | I Built a Reel Studio Into My Blog, and the Render Farm Costs Nothing |
| 2 | `02-cloned-voice-last-word.md` | My Cloned Voice Kept Swallowing Its Last Word. Measuring Beat Guessing. |
| 3 | `03-speech-check-cry-wolf.md` | Teaching a Speech Check Not to Cry Wolf |
| 4 | `04-sharp-noise-on-earbuds.md` | The Sharp Noise You Can Only Hear on Earbuds |
| 5 | `05-ai-pair-programmer-render-logs.md` | Building With an AI Pair Programmer: Real Render Logs Kept Us Honest |

## How to publish so they appear on /proof-of-work

`/proof-of-work` lists published posts with `source_type = 'original'`. The admin create form has no source type field, so the value is left out of the insert and the column's database default, `original`, applies. Posts created by hand in the admin therefore show up on /proof-of-work automatically. No code change is needed.

For each file, in Admin > Blog Posts > Create:

1. **Title**: the `title` from the front matter.
2. **Excerpt**: the `excerpt` (required, under 500 characters).
3. **Content**: switch the editor to its **Markdown** tab first (it opens in WYSIWYG), then paste everything below the closing `---` of the front matter. Pasting Markdown into the WYSIWYG view can escape the `##` headings and `**bold**`.
4. **Meta description**: the `meta_description`. Meta title can stay empty or repeat the title. Meta keywords: the tags, comma separated.
5. **Category**: the suggested `category` (all exist in `BlogCategorySeeder`), or any blog category you prefer.
6. **Tags**: the form only offers existing tags; tick any that match.
7. **Status**: Published. Leave the date empty to publish now, or set dates to space the series out (part 1 first).
8. **Featured image**: optional. With none, the site picks one from Pexels on publish. A real screenshot of the review page or Voice check would be stronger.

Notes:
- The slug is generated from the title by the site; the `slug` in the front matter is only a suggestion and is not used by the form.
- The `series` line is for your reference. If you want the series linked, add a line at the end of each post pointing to the next one once its URL exists.
- Em dashes are stripped on save anyway; these drafts contain none.
