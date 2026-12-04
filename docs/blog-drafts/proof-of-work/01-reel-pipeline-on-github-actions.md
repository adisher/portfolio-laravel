---
title: "I Built a Reel Studio Into My Blog, and the Render Farm Costs Nothing"
slug: reel-pipeline-github-actions-cloned-voice
excerpt: "Every article on my site can now become a vertical reel in my own cloned voice. The rendering runs on free GitHub Actions minutes, the upload squeezes through a shared hosting limit, and the public logs never show a word of the script."
category: "DevOps & Cloud"
tags: [GitHub Actions, Remotion, Chatterbox, Laravel, Voice Cloning, Automation]
meta_description: "How I turned blog articles into 1080x1920 reels with a cloned voice, Whisper checks and Remotion, rendered free on GitHub Actions and uploaded to shared hosting in 1.5 MB chunks."
series: "Building the reel pipeline (part 1 of 5)"
---

I write an article, it gets read by a few hundred people, and then it sits there. Meanwhile the same idea, said out loud in thirty seconds with captions, is the format every platform is pushing to the top of the feed. I did not want to become a video editor on top of a developer. I wanted my blog to hand me a finished reel and ask one question: is this good enough to post?

So I built that into the site. It is called Social Studio, and this is the first post in a short series about how it works and what went wrong on the way.

## The shape of the problem

My site runs on Laravel on shared hosting. That is a fine home for a blog and an admin panel. It is a terrible home for video. There is no GPU, no headless browser, no video encoder I can count on, and the upload size is capped. Anything heavy has to happen somewhere else and come back.

I also had three hard requirements:

- **It had to be my voice.** Record once, clone it, and use only that voice from then on.
- **Nothing goes out without me.** Every reel is reviewed and approved by hand.
- **It had to cost close to nothing** while I find out whether reels are even worth it for me.

## What happens when I press Render

The flow, start to finish:

1. In the admin I pick a published article. Claude writes a reel script from it using structured output: a list of scenes, each with on-screen text and a voice line, plus captions and titles for Instagram and YouTube. Scene length is never taken from the AI. It is worked out from the voice line itself, because the first live script claimed 42 seconds while holding 123 spoken words.
2. I review and edit the scenes on a review page. Editing the script resets any approvals.
3. Pressing Render starts a GitHub Actions workflow with the draft's ID.
4. The job fetches the script, images and my voice sample from a token-guarded endpoint on the site.
5. It speaks every line in my cloned voice with Chatterbox, an open source (MIT) voice model, on a plain CPU runner.
6. It listens back to every line with a Whisper speech check and keeps the best take.
7. Remotion renders the reel at 1080x1920 with word-highlight captions, plus a cover image.
8. The video goes back to the site, I get an email, and the review page shows the video and a per-scene Voice check.

## Why GitHub Actions

The repository is public, so Actions minutes cost nothing. A CPU runner is slow for a voice model, but slow is fine when the alternative is paying for a GPU to make reels nobody has watched yet. The models are cached between runs, so only the first render pays the download.

Speed did matter, though, and it improved as the voice logic got smarter rather than as the hardware got better. A full render took about 25 minutes on 22 October 2026, 19 minutes on 13 November, and 12 minutes on 14 November. The biggest single win was teaching the job when to stop: if two takes in a row miss the same words, a third take will not fix a word the voice cannot say as written, so it stops retrying that line.

## Getting a video back into shared hosting

The upload limit on my hosting is small, and a reel is several megabytes. The job sends the video back in 1.5 MB chunks. Each chunk carries its offset, and the site checks it, so a retried chunk can never be written twice or in the wrong place. When the last chunk lands, a final call stores the file, updates the scene timings and sends the review email.

One early bug is worth telling because it was so quiet. The job posted to the bare domain, which redirects to the www host. curl does not follow redirects by default, and with `--fail` a redirect still counts as success. So the failure report never reached the site and the reel sat on "Rendering" forever. The fix was to pin the www address and treat any answer that is not a 2xx as an error. I also added a "Stop waiting" button and a timeout that emails me, because a render that never reports back should not need me to notice.

## A public repo means public logs

This was the constraint that shaped the most code. On a public repository, anyone can read the Actions logs and download workflow artifacts. So:

- No tokens, no URLs with tokens, and no script text are ever printed.
- No audio or video is uploaded as an artifact. Results go straight back to the site.
- The workflow only runs on a manual dispatch, never on pull requests from forks.
- The site connection is set up from the admin: I paste a GitHub token once, the site verifies it, generates its own render key and saves it as an encrypted Actions secret. I never copy a secret by hand.

That left a real problem. How do you debug a voice you are not allowed to print? The answer became the theme of the whole project: log positions and measurements, not content. The log says "scene 2, word 7 did not match" and "the line ends 34 dB under its speech level", never what the word was. The full detail goes into a report that only the site receives.

**Measurements turned out to be better evidence than text anyway.**

## Where it stands

As of today, 4 December 2026, the pipeline renders reels end to end and I review every one. Two newer pieces are built: an automatic voice fix that sorts flagged words, corrects the reel's pronunciations and renders once more before I am emailed, and a read-only review key so a render can be checked without logging into the admin. Next comes the visual side: formats chosen per article, centred phrase captions, safe zones and stock footage.

The rest of this series goes into the parts that took the most rounds: a cloned voice that kept cutting off its own last word, a speech check that cried wolf, and a sharp noise I could only hear on earbuds.

If you run a content site and want this kind of pipeline built around your own stack, without a monthly bill for a render farm, that is exactly the sort of thing I like to build.
