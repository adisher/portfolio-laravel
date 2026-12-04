---
title: "Building With an AI Pair Programmer: Real Render Logs Kept Us Honest"
slug: ai-pair-programmer-verify-with-render-logs
excerpt: "I built my reel pipeline with an AI coding agent. It wrote most of the code. What made it work was not the code, but a rule we both followed: no fix counts until a real render proves it."
category: "Career & Growth"
tags: [AI Pair Programming, Claude, Debugging, Workflow, GitHub Actions]
meta_description: "Lessons from building an automated reel pipeline with an AI pair programmer: one problem per step, measurements in public logs, commit messages that record results, and tests that replay real renders."
series: "Building the reel pipeline (part 5 of 5)"
---

Here is a way to waste a week with an AI coding agent. Describe a problem you can hear, like "the voice sounds robotic and the endings get cut". Let it make five sensible changes at once. Render. It sounds a bit different. Describe the new problem. Repeat.

I know because that is how the first rounds of my reel pipeline went. The agent, Claude working in a cloud session on my repository, was quick and capable. The changes were reasonable. And after four rounds I could not tell which change had helped and which had made things worse.

What turned it around was not a better prompt. It was a working rule.

## One problem per step, with a "done when"

On 22 October 2026 we reset. From then on, each step had one goal and a "done when" that I would confirm on a real render. It is written into the project's plan document, so neither of us could drift from it:

1. **Evidence first.** The render sends a report: per scene, what was meant to be said, what the speech check heard, which words matched, which takes were tried. Done when I can see which words were misheard without guessing.
2. **Captions.** Done when captions only ever move forward.
3. **Pronunciation per reel.** Done when a re-render shows no flagged words.
4. **Voice energy.** Done when I sign off on the hook and outro.

The first step is the important one. Before it, I was the only sensor in the loop, and my description of a sound is vague. After it, the agent could read the same numbers I could.

## Measurements the agent can read

The repository is public, so the render logs are public. They can never contain the script, tokens or audio. That constraint pushed us toward something better than text: measurements.

For each scene, the log says which word positions did not match, how many dB under the speech level the line ends, what was trimmed, and where the audio clean-up acted. An agent can reason about those precisely. When I said "the last word gets cut", it could check the endings and find three scenes at -2, -8 and -10 dB, then find the cause in the trimming logic rather than guessing at it.

The captions bug is my favourite example. In a gap between two words, the caption fell back to the scene's last word, so it jumped to the final line and back. Replayed against real timings, one 12 word line had 9 backward jumps. That is not a vibe. It is a count, and it went to zero.

## Commit messages as a lab notebook

Every commit on the reel branch says what render it came from, what was measured, and what the fix was expected to change. For example: the render of 13 November 2026 had scenes ending at -2 to -10 dB; the commit explains why, and the next render's numbers confirm or refute it.

That turned the git history into the most useful document in the project. When a later change touched the same code, the reasoning was right there, with dates and numbers. It is also how I could write this series without making anything up: every figure in these posts traces back to a commit message, a test or a log.

## Tests that replay real renders

When the speech check flagged words that were actually fine, the fix was never just "loosen the matching". Each fix came with a test that replays what the speech model heard in that real render, scene by scene. Replaying the Voice check from 13 November after one batch of fixes, four red words became one, and the test suite now guards that result.

The render workflow runs those tests before it voices anything, so a change that breaks an old fix fails in seconds instead of after a full render.

## What the agent was great at, and where I mattered

It was great at the volume of careful work: number normalisation for things like "24h", "v2.1.0" and "$1.5M", a numpy-safe report writer, a true-peak limiter, chunked uploads that are safe to retry. It was also good at reading a measurement and saying what it implied.

Where I mattered was taste and ground truth. Only I could say the accent did not sound like me, that the hook needed more energy, or that an "s" stung on AirPods. Only I could approve a reel. The pipeline is built around that: nothing is published without my approval, and the global pronunciation list only grows from reels I have approved.

**The agent could not hear the reel. It could read every number about it.** Most of the work was making sure those numbers existed.

## Where it goes next

As of 4 December 2026, two more pieces are built: an automatic voice fix that sorts red words into false alarms, mispronunciations and slips, corrects the reel's pronunciation list and renders once more, and a read-only review key, so a render can be checked through an API without the admin, by me or by an agent. Next comes the visual side: a format chosen per article, centred phrase captions with a word highlight, safe zones for each platform, stock footage, and reaction cuts.

If you are thinking about bringing an AI coding agent into your own team's work, my advice is short. Give it a way to measure the thing you care about, write results into the history, and keep the final judgement with a human. I am glad to help set that up.
