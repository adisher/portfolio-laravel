---
title: "My Cloned Voice Kept Swallowing Its Last Word. Measuring Beat Guessing."
slug: cloned-voice-cut-last-word-measure-dont-guess
excerpt: "Every few lines, my AI voice stopped mid-word, like someone pulled the plug. Three rounds of guessing made it worse. What fixed it was measuring how loud each line's ending really was."
category: "AI & Machine Learning"
tags: [Voice Cloning, Whisper, Audio Processing, Python, Debugging]
meta_description: "Why a Whisper-checked cloned voice cut off its final words, and how measuring each line's ending in decibels took endings from -2 dB (cut mid-sound) to as low as -51 dB (clean)."
series: "Building the reel pipeline (part 2 of 5)"
---

You hear it before you can name it. A line in the reel ends, and the last word is not finished. It does not fade. It stops, as if someone muted the microphone halfway through a syllable. It happened in my own cloned voice, on my own reels, and it took me longer to fix than anything else in the pipeline.

This is the story of how it got fixed, and why the fix came from a number, not an idea.

## How a line is made

Each scene of a reel has one voice line. The render job speaks it with Chatterbox, an open source voice model cloned from a recording of me, and then listens back with Whisper, a speech recognition model. Whisper writes down what it heard, with a start and end time for every word. The job compares that with the script, scores the take, and tries again with a different seed if the take is poor.

Whisper's timings are also used to tidy the take: trim silence at the start, and cut off anything after the line, like a stray "um" or a word the model tacked on that was never in the script.

That tidying was the problem.

## Three rounds of guessing

The first fix was the obvious one. Whisper is known to mark word endings early, so I stopped trimming at Whisper's last word and trimmed on the audio's own sound segments instead. Better, but endings were still clipped.

Then came more changes in the same round: fades to stop the "mic switching on and off" sound between sentences, a faint room tone under the whole voiceover, a different slice of my recording for the voice print. Some of it helped. But I was changing several things at once without measuring the result, so fixes and regressions mixed together. By the fourth round I stopped and reset the approach: one problem per step, and a "done when" I could confirm on a real render.

**The first step of the reset was not a fix at all. It was evidence.**

## Making the ending measurable

The render now logs how each line ends. For every kept take, it measures how loud the very end of the line is compared with the line's own speech level. A word that finishes naturally decays, so its tail sits far below the speech level. A word that is chopped is still loud when the audio stops.

The log holds no script text, because the repository is public. It just says, per scene: how many dB the ending sits under the speech, how much was trimmed, and a warning if a line looks cut.

The first render with that check, on 13 November 2026, settled the argument immediately. Three scenes ended at -2, -8 and -10 dB. Those lines were not fading out. They were being cut while the voice was still sounding.

## The real cause

With numbers on the table, the cause was easy to trace. When Whisper misheard the final word of a line, the matching logic could not line it up with the script. One example from the commit history: "bio" heard as "bile". An unmatched word at the end looked exactly like an extra word the model had tacked on after the line, so the job cut the audio at that word's start. Half the real last word went with it.

A second effect made it worse. Even when the last word did match, Whisper's end time for it is early, so a cut placed just after it still landed inside the sound.

## The fix, in four parts

1. **Keep edge words.** The line now runs to the last matched word plus as many unmatched heard words as there are unmatched script words at that edge. A misheard last word is treated as the last word, not as an extra.
2. **Cut only at a real silent gap.** Tacked-on words and leading fillers are removed only where the audio has an actual pause, at least 30 dB under the line's speech level. With no pause, the sound is kept. A cut that would still land mid-sound moves on to the next quiet moment, at most 0.4 seconds later.
3. **Prefer takes that end cleanly.** Each take's ending is measured after the same trim the kept take would get. An ending louder than -25 dB costs the take points, so a clean ending wins and a loud one earns another try.
4. **A soft fallback.** If even the best take ends loud, the line gets a 250 ms fade and a moment of silence. It trails off like a speaker finishing, instead of stopping dead, and the log asks for a listen.

Along the way, the same render exposed a crash: it voiced every scene, then failed writing the report because some trim values were numpy types that JSON cannot write. Small, but it would have hidden the very evidence I needed, so every report is now written with a numpy-safe fallback, and tests cover the trimming cases on synthetic audio.

## The result

After the change, line endings moved from -2 to -10 dB, cut in the middle of a sound, to between -34 and -51 dB. That is a voice finishing its words.

I could have kept tuning by ear. Each round would have felt like progress and some of them would have been. But I only found the real cause once the pipeline could tell me, in a number, how each line ended. That is the habit I took from this: when a bug is something you hear, find a way to measure it, then fix the measurement.

The next post is about the other side of the same check: a speech checker so eager to catch mistakes that most of what it flagged were not mistakes at all.
