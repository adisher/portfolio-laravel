import type { Word } from '../types';

/**
 * Which word is being said at time t (seconds from the scene start).
 *
 * Between two words (Whisper's timings leave small gaps) the word that was
 * just said stays current. Returns -1 before the first word starts.
 *
 * The previous version fell back to the scene's LAST word whenever t sat in a
 * gap, so captions jumped to the final line and back several times a sentence.
 */
export const currentWordIndex = (words: Word[], t: number): number => {
  let current = -1;
  for (let i = 0; i < words.length; i++) {
    if (words[i].start <= t) current = i;
    else break;
  }
  return current;
};

/** A caption phrase: indexes into the scene's words, [from, to). */
export type Phrase = { from: number; to: number };

// At 76 px Satoshi Black a 780 px caption line holds about 18 characters, so
// two lines hold about 34.
const IDEAL_CHARS = 14;
const MAX_CHARS = 34; // two full lines
const MAX_WORDS = 5;
const PAUSE = 0.35; // seconds of silence that end a phrase

const SENTENCE_END = /[.!?]["')\]]*$/;
const CLAUSE_END = /[,;:]["')\]]*$/;
// Small words that lean on the next one: a phrase never ends on them.
const LEANS = new Set(['a', 'an', 'the', 'of', 'to', 'in', 'on', 'at', 'for', 'with', 'and', 'or', 'but', 'my', 'your', 'our', 'its', 'their', 'from', 'by', 'into', 'than']);

/** The caption form of a word: the script's own spelling, without end punctuation. */
export const captionText = (w: string) => w.trim().replace(/[.,!?;:]+(["')\]]*)$/, '$1');

/** How awkward a phrase of words[from, to) is; lower is better. */
const cost = (words: Word[], from: number, to: number, clauseLength: number): number => {
  const texts = words.slice(from, to).map((w) => captionText(w.text));
  const chars = texts.join(' ').length;
  const n = to - from;
  let c = (chars - IDEAL_CHARS) ** 2;
  if (chars > MAX_CHARS) c += 10000;
  if (n > MAX_WORDS) c += 10000;
  if (n === 1 && clauseLength > 1) c += 500;                       // a word on its own
  if (to < from + clauseLength && LEANS.has(texts[n - 1].toLowerCase())) c += 400; // ends leaning
  return c;
};

/** Best split of one clause into phrases (a tiny dynamic programme). */
const splitClause = (words: Word[], start: number, end: number): Phrase[] => {
  const len = end - start;
  const best: number[] = [0];
  const back: number[] = [0];
  for (let i = 1; i <= len; i++) {
    best[i] = Infinity;
    for (let j = Math.max(0, i - MAX_WORDS - 2); j < i; j++) {
      // "ends leaning" only applies inside the clause, so pass where it ends.
      const c = best[j] + cost(words, start + j, start + i, i === len ? i - j : len);
      if (c < best[i]) { best[i] = c; back[i] = j; }
    }
  }
  const out: Phrase[] = [];
  for (let i = len; i > 0; i = back[i]) out.unshift({ from: start + back[i], to: start + i });
  return out;
};

/**
 * Group words into short phrases the way people read them: split at
 * sentence and clause ends and at pauses, then into even phrases of about
 * one line (never more than two), never ending on a small leaning word, and
 * avoiding a word on its own.
 */
export const phrases = (words: Word[]): Phrase[] => {
  const out: Phrase[] = [];
  let start = 0;
  for (let i = 0; i < words.length; i++) {
    const next = words[i + 1];
    const text = words[i].text.trim();
    const pause = next ? next.start - words[i].end >= PAUSE : false;
    if (!next || SENTENCE_END.test(text) || CLAUSE_END.test(text) || pause) {
      out.push(...splitClause(words, start, i + 1));
      start = i + 1;
    }
  }
  // A one-word clause joins the phrase before it when they fit on two lines
  // and no sentence ends between them.
  for (let k = out.length - 1; k > 0; k--) {
    const p = out[k], q = out[k - 1];
    if (p.to - p.from !== 1 || SENTENCE_END.test(words[q.to - 1].text.trim())) continue;
    const joined = words.slice(q.from, p.to).map((w) => captionText(w.text)).join(' ');
    if (joined.length <= MAX_CHARS && p.to - q.from <= MAX_WORDS) out.splice(k - 1, 2, { from: q.from, to: p.to });
  }
  return out;
};

/** The phrase on screen at time t: from just before its first word until the next phrase starts. */
export const phraseAt = (words: Word[], list: Phrase[], t: number): Phrase | null => {
  let shown: Phrase | null = null;
  for (const p of list) {
    if (words[p.from].start - 0.1 <= t) shown = p;
    else break;
  }
  return shown;
};
