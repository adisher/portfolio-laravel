"""Tests for the text and checking helpers in voice.py (no voice model needed).

Run: python video/pipeline/test_voice.py   (or pytest video/pipeline)
"""
import pathlib
import sys
import types

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
sys.modules.setdefault("soundfile", types.ModuleType("soundfile"))  # only used for file I/O

import voice as v  # noqa: E402

PAIRS = [("GPT", "G P T"), ("US", "U S"), ("C#", "C sharp"), (".NET", "dot net"), ("cache", "cash"),
         ("adilsher.pro", "Adil Sher dot pro"), ("Muse Glimmer", "Mews Glimmer")]


def said(text, pairs=PAIRS):
    return v.pronounce(text, pairs)[0]


def test_acronym_entries_match_case():
    assert said("Let us ship it in the US.") == "Let us ship it in the U S."


def test_symbols_belong_to_the_name():
    assert said("I wrote C# and C.") == "I wrote C sharp and C."
    assert said("Then .NET over the net.") == "Then dot net over the net."


def test_entries_apply_inside_compounds_and_possessives():
    assert said("GPT-5.6-Cyber beat GPT-5.") == "G P T five point six Cyber beat G P T five."
    assert said("GPT's price and Cache-Control.") == "G P T's price and cash Control."


def test_multi_word_entry_and_domain():
    assert said("Muse Glimmer is on adilsher.pro!") == "Mews Glimmer is on Adil Sher dot pro!"
    assert said("Read it on dev.to today.") == "Read it on dev dot to today."


def test_numbers_units_versions_ids():
    assert said("It costs $75, up 40%.") == "It costs seventy-five dollars, up forty percent."
    assert said("$1.5M raised in 2026.") == "one point five million dollars raised in twenty twenty-six."
    assert said("Within 24h and 300ms, 1.5MB, 10x.") == "Within twenty-four hours and three hundred milliseconds, one point five megabytes, ten times."
    assert said("Ship v2.1.0 now.") == "Ship version two point one point zero now."
    assert said("Patch CVE-2026-109618.") == "Patch CVE twenty twenty-six one zero nine six one eight."
    assert said("Over 10,000 users.") == "Over ten thousand users."


def test_built_ins():
    assert said("Next.js vs Vue.js on V8.") == "Next J S versus Vue J S on V eight."


def test_captions_keep_the_written_words():
    _, mapping = v.pronounce("GPT-5.6 is out!", PAIRS)
    assert [m[0] for m in mapping] == ["GPT-5.6", "is", "out!"]


def check(script, heard):
    spoken = v.words_of(said(script))
    return v.compare(spoken, v.words_of(heard))


def test_numbers_are_checked():
    assert check("It costs $75 a month.", "It costs $75 a month.")["mismatches"] == 0
    assert check("It costs $75 a month.", "It costs seventy dollars a month.")["mismatches"] == 1


def test_written_forms_heard_are_not_flagged():
    assert check("GPT-5.6 is up 40%.", "GPT 5.6 is up 40%.")["mismatches"] == 0
    assert check("Read it on dev.to today.", "Read it on dev .2 today.")["mismatches"] == 0
    assert check("Within 24h.", "Within 24 hours.")["mismatches"] == 0
    assert check("In 2025.", "In twenty twenty five.")["mismatches"] == 0


def timed(text, start=0.0, step=0.3):
    return [(w, start + k * step, start + k * step + 0.25) for k, w in enumerate(text.split())]


def bounds(script, heard_text):
    spoken = v.words_of(said(script))
    heard = timed(heard_text)
    cmp = v.compare(spoken, [w for w, _, _ in heard])
    return v.line_bounds(len(spoken), heard, cmp)


def test_misheard_last_word_is_kept_not_cut():
    # The bug behind the cut-off endings: "bio" heard as "bile" was treated
    # as an extra word, and the audio was cut at its start.
    line, before, after = bounds("link in my bio!", "link in my bile.")
    assert [w for w, _, _ in line] == ["link", "in", "my", "bile."]
    assert after is None and before is None


def test_tacked_on_words_and_fillers_are_still_cut():
    line, before, after = bounds("link in my bio!", "Um, link in my bio! Dental?")
    assert [w for w, _, _ in line] == ["link", "in", "my", "bio!"]
    assert before == 0.25          # end of "Um,"
    assert after == 1.5            # start of "Dental?"


def test_misheard_last_word_then_extra_word():
    line, _, after = bounds("link in my bio!", "link in my bile. Dental?")
    assert [w for w, _, _ in line][-1] == "bile."
    assert after == 1.2            # only "Dental?" is cut


def test_ending_check_flags_a_chopped_line():
    sr = v.SR
    t = np.arange(int(sr * 1.0)) / sr
    tone = (0.5 * np.sin(2 * np.pi * 220 * t)).astype(np.float32)
    decayed = tone * np.clip((1.0 - t) / 0.3, 0, 1).astype(np.float32)  # fades to silence
    words = [("word", 0.0, 0.7)]
    assert v.ending_check(tone, words)["clipped"] is True
    assert v.ending_check(decayed, words)["clipped"] is False


def test_report_values_are_json_safe():
    import json
    out = json.dumps({"a": np.bool_(True), "b": np.int64(3), "c": np.float32(0.5)}, default=v.json_safe)
    assert json.loads(out) == {"a": True, "b": 3, "c": 0.5}


def burst(seconds, freq=180.0, decay=0.12):
    t = np.arange(int(seconds * v.SR)) / v.SR
    env = np.minimum(1, t / 0.02) * np.clip((seconds - t) / decay, 0, 1)
    return (0.4 * np.sin(2 * np.pi * freq * t) * env).astype(np.float32)


def silence(seconds):
    return np.zeros(int(seconds * v.SR), np.float32)


def have_librosa():
    try:
        import librosa  # noqa: F401
        return True
    except ImportError:
        print("skip (librosa not installed)")
        return False


def test_tail_heard_as_an_extra_word_is_not_cut():
    # Render of 13 Nov 2026: Whisper heard an "extra word" right after the
    # line, which was really the tail of the last word, and the cut at
    # Whisper's early word end left the line ending at -2 to -10 dB.
    if not have_librosa():
        return
    audio = np.concatenate([silence(0.1), burst(0.4), silence(0.05), burst(0.5), silence(0.3)])
    words = [("one", 0.1, 0.4), ("two", 0.55, 0.8)]          # Whisper ends "two" early (real end 1.05)
    quality = {"start": 0.1, "end": 0.8, "cut_after": 0.85, "cut_before": None}
    out, _, info = v.trim_to_words(audio, words, quality)
    assert info["cut_extra_after"] is False
    assert len(out) / v.SR >= 1.05
    assert v.ending_check(out, words)["clipped"] is False


def test_separate_word_after_a_pause_is_cut():
    if not have_librosa():
        return
    audio = np.concatenate([silence(0.1), burst(0.4), silence(0.05), burst(0.5), silence(0.35), burst(0.3, 300), silence(0.2)])
    words = [("one", 0.1, 0.4), ("two", 0.55, 0.95)]
    quality = {"start": 0.1, "end": 0.95, "cut_after": 1.45, "cut_before": None}
    out, _, info = v.trim_to_words(audio, words, quality)
    assert info["cut_extra_after"] is True
    assert 1.05 <= len(out) / v.SR < 1.45                      # whole of "two", none of the extra word
    assert v.ending_check(out, words)["clipped"] is False
    import json
    json.dumps(info)                                             # plain types, no numpy


def test_a_take_that_ends_loud_scores_lower():
    base = {"mismatches": 0}
    q = {"noise": 0.0, "pace": 3.0}
    clean = v.take_score(base, {**q, "end_db": -40.0}, 0)
    loud = v.take_score(base, {**q, "end_db": -20.0}, 0)
    cut = v.take_score(base, {**q, "end_db": -2.0}, 0)
    assert clean == 1.0 and abs(loud - 0.9) < 1e-9 and abs(cut - 0.7) < 1e-9
    assert loud < v.GOOD_ENOUGH                                  # earns another take


def test_soften_end_lets_a_loud_line_trail_off():
    tone = burst(1.0, decay=0.001)                               # still loud at its last sample
    words = [("word", 0.0, 0.9)]
    assert v.ending_check(tone, words)["clipped"] is True
    soft = v.soften_end(tone)
    assert v.ending_check(soft[: len(tone)], words)["clipped"] is False
    assert len(soft) > len(tone)                                 # a moment of silence after


def test_limiter_eases_peaks_without_clipping():
    t = np.arange(v.SR) / v.SR
    audio = (0.3 * np.sin(2 * np.pi * 200 * t)).astype(np.float32)
    audio[12000:12240] *= 4.0                                    # a 10 ms peak at 1.2, over full scale
    out, reduced, deepest = v.limit(audio)
    assert np.abs(out).max() <= v.CEILING + 1e-3
    assert reduced > 0 and deepest < 0
    assert np.allclose(out[:6000], audio[:6000])                 # quiet speech before the peak untouched
    same, none, _ = v.limit(audio * 0.5 / 1.2)
    assert none == 0 and np.array_equal(same, audio * 0.5 / 1.2)


def test_heard_words_use_the_same_pronunciations():
    # Render of 13 Nov 2026: the voice said "cash" as told, Whisper wrote the
    # word it knows, "Cache", and the check marked a correct word red.
    pairs = [("cache", "cash")]
    spoken = v.words_of(v.pronounce("Cache cuts the cost.", pairs)[0])
    v.HEARD_LEXICON = v.Lexicon(pairs)
    try:
        assert v.compare(spoken, v.words_of("Cache cuts the cost."))["mismatches"] == 0
        assert v.compare(spoken, v.words_of("Cash cuts the cost."))["mismatches"] == 0
        assert v.compare(spoken, v.words_of("Crash cuts the cost."))["mismatches"] > 0   # a real miss still shows
    finally:
        v.HEARD_LEXICON = None


def test_per_cent_counts_as_percent():
    spoken = v.words_of(said("Costs fell 2.5 percent."))
    for heard in ["Costs fell 2.5 percent.", "Costs fell 2.5%.", "Costs fell 2.5 per cent."]:
        c = v.compare(spoken, v.words_of(heard))
        assert c["mismatches"] == 0 and not any(c["heard_extra"]), heard


def red_words(script, heard):
    said_text, mapping = v.pronounce(script, [])
    spoken = v.words_of(said_text)
    return [w["text"] for w in v.word_flags(mapping, spoken, v.words_of(heard)) if not w["ok"]]


def test_voice_check_of_13_nov_2026_scene_3():
    # Whisper split both decimals ("5 .6", "2 .5") and wrote "DPT" for "GPT":
    # three red words for a line the owner heard said correctly.
    assert red_words("GPT-5.6-Cyber costs 2.5 times more than the flagship. That friction is intentional.",
                     "DPT 5 .6 Cyber costs 2 .5 times more than the flagship. That friction is intentional.") == []
    assert red_words("Read it on dev.to today.", "Read it on dev .2 today.") == []   # a spoken dot still works


def test_voice_check_of_13_nov_2026_scene_5():
    red = red_words("Cache reads cost 90 percent less. For agent workflows, that compounds extremely fast.",
                    "Cash reads cost 90 less for agent workflows that compounds extremely fast.")
    try:
        import jellyfish  # noqa: F401
        assert red == ["percent"]          # "Cash" is "Cache"; a word Whisper never wrote stays red
    except ImportError:
        assert "percent" in red


def test_acronyms_differing_in_a_rhyming_letter_match():
    assert v.sounds_same("gpt", "dpt")
    assert not v.sounds_same("gpt", "gpu")            # a different sound
    assert not v.sounds_same("gpt", "dpd")            # two letters off


def test_percent_sign_timed_as_its_own_word_is_kept():
    # Render of 14 Nov 2026, scene 5: Whisper timed "90%" as "90" and "%";
    # the "%" was dropped as a noise, so "percent" looked unsaid in every take.
    heard = [("Cash", 0.0, 0.3), ("reads", 0.3, 0.6), ("cost", 0.6, 0.9), ("90", 0.9, 1.2),
             ("%", 1.2, 1.5), ("less.", 1.5, 1.8), ("It", 1.9, 2.0), ("is", 2.0, 2.1), ("$", 2.1, 2.2), ("75.", 2.2, 2.5)]
    words, sounds = v.split_non_speech(heard)
    assert sounds == 0
    assert [w for w, _, _ in words] == ["Cash", "reads", "cost", "90%", "less.", "It", "is", "$75."]
    assert words[3][1:] == (0.9, 1.5)
    spoken = v.words_of(said("Cache reads cost 90 percent less. It is $75."))
    assert v.compare(spoken, [w for w, _, _ in words])["mismatches"] == 0


def voiced(seconds=1.0, seed=0):
    """A speech-like test signal: a 150 Hz voice with harmonics up to ~3 kHz."""
    t = np.arange(int(seconds * v.SR)) / v.SR
    audio = sum((0.25 / k) * np.sin(2 * np.pi * 150 * k * t) for k in range(1, 20))
    return audio.astype(np.float32)


def has_scipy():
    try:
        import scipy  # noqa: F401
        return True
    except ImportError:
        print("skip (scipy not installed)")
        return False


def test_true_peak_catches_peaks_between_samples():
    # A tone at a quarter of the sample rate, phased so every sample misses the crest.
    n = np.arange(2400)
    audio = (0.9 * np.sin(2 * np.pi * n / 4 + np.pi / 4)).astype(np.float32)
    assert np.abs(audio).max() < 0.64                     # the samples alone say -4 dB
    if has_scipy():
        assert v.true_peak_db(audio) > -1.5                # the rebuilt wave reaches about -0.9 dB
        out, _, _ = v.limit(audio)
        assert v.true_peak_db(out) <= 20 * np.log10(v.CEILING) + 0.3


def test_clicks_are_smoothed_and_the_voice_is_left_alone():
    if not has_scipy():
        return
    clean = voiced()
    audio = clean.copy()
    audio[12000] += 0.6                                    # a one-sample click mid-word
    audio[12001] -= 0.4
    out, times = v.declick(audio)
    assert times == [0.5]
    assert abs(out[12000] - clean[12000]) < 0.2            # the sharp part of the spike is gone (0.6 before)
    far = np.r_[0:11000, 13000:len(clean)]
    assert np.max(np.abs(out[far] - audio[far])) < 1e-3    # the rest is untouched
    again, none = v.declick(clean)
    assert none == [] and np.max(np.abs(again - clean)) < 1e-4


def test_harsh_s_sounds_are_eased_and_vowels_are_not():
    if not has_scipy():
        return
    rng = np.random.default_rng(1)
    vowel = voiced(0.6)
    hiss = np.zeros(int(0.15 * v.SR), np.float32)
    from scipy.signal import sosfiltfilt
    hiss = sosfiltfilt(v.biquad("highpass", 6000)[None, :], rng.normal(0, 0.5, len(hiss))).astype(np.float32)
    audio = np.concatenate([vowel, hiss, vowel])
    out, stats = v.deess(audio)
    s0, s1 = len(vowel), len(vowel) + len(hiss)
    rms = lambda x: float(np.sqrt(np.mean(x ** 2)))
    assert 20 * np.log10(rms(out[s0 + 600:s1 - 600]) / rms(audio[s0 + 600:s1 - 600])) < -4   # the "s" is eased
    assert np.max(np.abs(out[:s0 - 1500] - audio[:s0 - 1500])) < 0.02                   # the vowel is not
    assert stats["eased_ms"] > 50 and stats["deepest_db"] <= -4


def test_clean_up_reports_by_scene_without_text():
    if not has_scipy():
        return
    a, b = voiced(1.0), voiced(1.0)
    b[6000] += 0.7
    out, summary = v.clean_up(np.concatenate([a, b]), [1.0, 1.0])
    assert summary["clicks"] == 1 and summary["click_scenes"] == [2]
    assert set(summary) >= {"sibilance_eased_ms", "sibilance_scenes", "peak_before_db"}


def test_voice_check_of_1_dec_2026_reel_2():
    # Reel #2: five of seven red words were the checker, not the voice.
    pairs = [("HPA", "H P A"), ("Redis", "Red iss")]
    v.HEARD_LEXICON = v.Lexicon(pairs)
    try:
        spoken = v.words_of(v.pronounce("The HPA watched CPU, but the real bottleneck was a Redis queue 50,000 jobs deep.", pairs)[0])
        heard = v.words_of("The HPA watched CPU, but the real bottleneck was at Redis Q 50 ,000 jobs deep.")
        flags = v.compare(spoken, heard)["spoken_ok"]
        assert [w for w, ok in zip(spoken, flags) if not ok] == ["a"]          # only the real slip ("at")
        spoken = v.words_of("Gauges for queue depth, counters for totals.")
        assert v.compare(spoken, v.words_of("Gauges for Q depth, counters for totals."))["mismatches"] == 0
        spoken = v.words_of("a tiny HTTP server turning app state into numbers.")
        assert v.compare(spoken, v.words_of("a tiny HTTP server turning AppState into numbers."))["mismatches"] == 0
        # A word chopped into pieces is still a real problem.
        spoken = v.words_of("into Pro mee thee us numbers.")
        assert v.compare(spoken, v.words_of("into pro -me -the -us numbers."))["mismatches"] > 0
        assert v.compare(v.words_of("a cute dog"), v.words_of("a Q dog"))["mismatches"] > 0   # not a letter name
    finally:
        v.HEARD_LEXICON = None


if __name__ == "__main__":
    tests = [f for name, f in sorted(globals().items()) if name.startswith("test_")]
    for f in tests:
        f()
        print(f"ok  {f.__name__}")
    print(f"{len(tests)} passed")
