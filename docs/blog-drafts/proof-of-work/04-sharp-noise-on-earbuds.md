---
title: "The Sharp Noise You Can Only Hear on Earbuds"
slug: sharp-sibilance-earbuds-de-esser-cloned-voice
excerpt: "On laptop speakers my reels sounded fine. On AirPods, every 's' stung. The loudness numbers were perfect, which is exactly why it took a closer measurement to find the problem."
category: "AI & Machine Learning"
tags: [Audio Processing, De-esser, Loudness, Python, Voice Cloning]
meta_description: "Finding harsh sibilance in a cloned voice: loudness was -16 LUFS and true peak -1.2 dB, but 's' sounds sat only 1.5 to 5 dB under the vowels. How a retuned de-esser fixed it."
series: "Building the reel pipeline (part 4 of 5)"
---

Put the reel on laptop speakers and it sounds fine. Put in a pair of AirPods and something is wrong: every "s" has an edge on it, a small hiss that lands right in your ear. Not loud enough to call distortion. Sharp enough that you would scroll past.

That was the report on my cloned voice reels, and the first thing I learned is that the usual audio numbers said everything was fine.

## The numbers that said "fine"

I measured the real published video, not the voice file before encoding, because the video is what people hear. Loudness was -16 LUFS, right on target for social video. True peak was -1.2 dB, under full scale with room to spare.

Earlier rounds had already dealt with the obvious suspects. Loudness normalisation used to push peaks over full scale, which were then hard-clipped. That was replaced first with a look-ahead peak limiter, and later with true-peak limiting at -1.5 dB, measured with 4x oversampling. The reason for the oversampling is that the AAC audio in the video can rebuild peaks between the original samples, and those are the ones that crackle on earbuds. A click repair also smooths the short spikes the voice model sometimes leaves inside a word.

So the levels were right, the peaks were right, and it still stung.

## Looking at balance, not level

The problem was not how loud the voice was. It was how loud one part of the voice was compared with another.

In natural speech, the hiss of an "s" sits well under the vowels around it, roughly 10 to 15 dB under. That gap is part of why a real voice sounds comfortable. When I measured the cloned voice the same way, the "s" sounds sat only 1.5 to 5 dB under the vowels. They were nearly as loud as the body of the word.

On laptop speakers, which roll off the very top of the range, you barely notice. Earbuds sit in your ear and reproduce that top end faithfully, so the imbalance becomes a sting.

**Every overall number can be perfect while the balance inside a word is wrong.**

## The de-esser that barely did anything

A de-esser is the standard tool: turn down the high band, where "s", "sh" and "t" live, only while it is too loud. My first version split the audio at 4.5 kHz and eased that band by up to 8 dB when it rose above a threshold.

The threshold was the mistake. It was set relative to the line's overall speech level. But the "s" sounds were not loud compared with the line. They were loud compared with the vowels next to them. Measured against the overall level, most of them never crossed the line, so the de-esser barely acted.

## Retuned against the vowels

The retune changed what "too loud" means. The de-esser now compares the sibilant band with the vowel band, the part of the voice that carries the body of each word, and uses a sharper band split so it touches less of the sound around the "s".

With that, the loudest "s" came down to about 12 dB under the vowels, inside the natural range. And it acts only where it is needed: on a 33 second reel, it touched 1.4 seconds of audio. Everything else is left exactly as the voice made it.

Like the rest of the pipeline, it reports what it did without printing any script text, because the render logs are public. The log says how long it acted, how deep it went at most, and in which scenes. That is enough to tell, from the log alone, whether a render needs a listen.

## A bug found on the way

While checking this I found something unrelated and worse. When a render finished, the site replaced the reel's whole script with just the scenes from the render. That quietly wiped the reel's own pronunciation list, the per-reel corrections that keep words like product names said right. It happened after every render: reel #2 lost all three of its entries, and because approval is what adds a reel's words to the global list, they could never have reached it either. The fix is simple: finishing a render updates the scenes and leaves everything else in the script alone. It also mattered for the automatic voice fix that came next, which works by editing exactly that list.

Bugs like that do not make a sound. They only show up when you look closely at the data around the thing you are actually chasing.

## What I took from it

Two lessons, both small and both easy to forget:

1. **Test on the device people use.** Most reels are watched on phones, often with earbuds. A mix that sounds fine on a laptop is not proof of anything.
2. **Measure ratios, not just totals.** Loudness and peak are totals. The thing that hurt was a ratio between two parts of the same word.

If your product generates audio, voice or video automatically and you want it checked the way a listener hears it, that is work I enjoy. The last post in this series is about how I built all of this with an AI pair programmer, and why real render logs were the thing that kept both of us honest.
