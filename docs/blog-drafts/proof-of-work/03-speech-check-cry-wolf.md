---
title: "Teaching a Speech Check Not to Cry Wolf"
slug: whisper-speech-check-false-alarms
excerpt: "My reel pipeline marks every misspoken word in red. On one reel it flagged seven words, and five of them were said perfectly. Here is how I made the checker trustworthy without making it blind."
category: "AI & Machine Learning"
tags: [Whisper, Speech Recognition, Testing, Python, Voice Cloning]
meta_description: "How I fixed false red words in a Whisper speech check for cloned-voice reels: decimals, rhyming acronyms, sound-alike words and symbols, each with a regression test replaying a real render."
series: "Building the reel pipeline (part 3 of 5)"
---

A check that is wrong half the time is worse than no check. With no check, you listen. With a bad one, you learn to ignore it, and then it misses the one word that really was wrong.

That was where my reel pipeline was heading. Every render ends with a Voice check on the review page: each scene's line, with any word the voice got wrong shown in red. I added it so I would stop guessing at mispronunciations. Then I started getting red words I had listened to and knew were fine.

## How the check works

The render speaks each line in my cloned voice, then Whisper listens back and writes down what it heard. The checker compares Whisper's words with the script. Anything that does not match is red, costs the take points, and can trigger another take.

The catch is that Whisper is a transcriber, not a judge. It writes what it thinks it heard, in its own spelling, with its own habits. A correct word can come back in a form the script does not use, and a naive compare calls that a mistake.

## The false alarms, one by one

Every one of these came from a real render the owner, me, had listened to:

- **"2.5" heard as "2 .5".** Whisper split the decimal, and the ".5" was read as a spoken "dot five", a rule I had written for things like "dev.to". A dot-number straight after a number is now joined back into the decimal. After a word it is still a spoken "dot".
- **"DPT" for "GPT".** Letters that rhyme on "ee" (B, C, D, E, G, P, T, V, Z) are easy to confuse. Acronyms that differ in one of those letters now match.
- **"Cash" for "Cache".** The voice said "cash", because that is how my pronunciation list says it. Whisper sometimes wrote "Cache", sometimes "Cash". Heard words now go through the same pronunciation list as the script, and one-for-one swaps that sound the same (checked with a phonetic code) match. Dropped or added words are still caught.
- **"%" dropped as noise.** Whisper timed "90%" as two words, "90" and "%". The "%" has no letters, so it was thrown away as a non-word sound, and "percent" looked unsaid in all four takes. Symbols that Whisper times on their own are now joined back onto their number first.
- **"Q" for "queue", "50 ,000" for "50,000", "AppState" for "app state".** Same family: a correct word in an unexpected form. Each one is now normalised before the compare.

There were also earlier ones, like "to" written as ".2" after "dev", and "$75" written where the script said "seventy-five dollars". Prices are now spoken automatically, and "$" is read as dollars on both sides.

## The rule I kept to

For each false alarm I asked two questions. Would the fix have let a real mistake through? And can I prove the fix works on the actual render that went wrong?

The first question is why the matching stays strict on the things that matter. A sound-alike swap passes, but a dropped word does not. "Catch" for "cache" is still red. A rhyming acronym letter passes, but a different acronym does not.

The second is why every fix ships with a regression test that replays what Whisper actually heard in that render, scene by scene, so the same false alarm can never quietly come back. When I replayed the Voice check from 13 November 2026 after the first batch of fixes, four red words became one. The last one, "percent", turned out to be Whisper itself: the smaller base.en model never wrote it at all. The check moved up to small.en, which hears more reliably.

**A checker earns trust the same way a person does: by being right when it raises its hand.**

## Reel #2: sorting the red

On 1 December 2026, reel #2 came back with seven red words. That sounds bad until you sort them:

- Five were the checker, all in the families above.
- One was caused by the AI that writes the script. For "Prometheus" it wrote a syllable respelling, "Pro mee thee us", into the pronunciation list. The voice read it as four separate words, and the check rightly flagged it. The script prompt already forbade invented phonetic spellings, and this was a case it had missed, so it now rules out syllable respellings by name.
- One was a small slip by the voice.

So out of seven, one was a real voice error. That ratio is what made the next step possible.

## From red words to an automatic fix

Once most red words could be explained, the explanation itself could be automated, and that is now built. After a render with red words, the AI sorts each one into false alarm, mispronounced, or slip. False alarms are left alone. Mispronounced words get an entry in that reel's own pronunciation list, or lose a wrong one. Then the reel renders once more, before I am emailed. It gets one round per render I start, so it can never loop, and it only writes entries for words that are in the script, never for words the global list has already settled.

The reel's list is merged over a global list at render time, and the global list grows whenever I approve a reel. It never overwrites a word that is already there; a conflicting pronunciation is named for me to settle by hand. So the vocabulary builds up across reels instead of being re-argued every time.

None of that would be safe if the checker still cried wolf. An automatic fixer fed with false alarms would keep "fixing" words that were fine, and could make them worse. Getting the checker right was the groundwork, not a side quest.

If your product relies on an AI model checking another model's output, that is the part worth investing in first. I am happy to talk through how I would set it up for your stack.
