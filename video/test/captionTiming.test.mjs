// Run: npm test (Node 22, strips the TypeScript types itself)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { captionText, phraseAt, phrases } from '../src/components/captionTiming.ts';

const timed = (line, per = 0.3) => line.split(' ').map((text, i) => ({ text, start: i * per, end: i * per + per * 0.8 }));
const show = (words) => phrases(words).map((p) => words.slice(p.from, p.to).map((w) => captionText(w.text)).join(' '));

test('phrases break at clause ends and stay short', () => {
  const out = show(timed('The HPA watched CPU, but the real bottleneck was a Redis queue 50,000 jobs deep.'));
  assert.deepEqual(out, ['The HPA watched CPU', 'but the real', 'bottleneck was', 'a Redis queue', '50,000 jobs deep']);
  for (const p of out) assert.ok(p.length <= 34, p);
});

test('names keep their spelling and end punctuation goes', () => {
  assert.equal(captionText('GPT-5.6-Cyber.'), 'GPT-5.6-Cyber');
  assert.equal(captionText('Dev.to,'), 'Dev.to');
  assert.equal(captionText('90%!'), '90%');
});

test('no phrase ends on a small leaning word, and no word is left alone', () => {
  for (const line of [
    'Most teams scale on CPU because it is easy to measure, not because it is the right signal.',
    'Full breakdown is on my site, link in my bio!',
    'Picking the right type matters more than you think.',
  ]) {
    const out = show(timed(line));
    for (const p of out) assert.ok(!/ (a|an|the|of|to|my|your|for)$/i.test(p), `${p} in ${out.join(' | ')}`);
    assert.ok(out.slice(0, -1).every((p) => p.includes(' ')) || out.length === 1, out.join(' | '));
  }
});

test('a pause ends a phrase, and the shown phrase follows time', () => {
  const words = [
    { text: 'Wait', start: 0, end: 0.3 },
    { text: 'for', start: 0.9, end: 1.1 }, { text: 'it', start: 1.1, end: 1.3 },
  ];
  assert.deepEqual(show(words), ['Wait', 'for it']);
  const list = phrases(words);
  assert.equal(phraseAt(words, list, -0.5), null);
  assert.deepEqual(phraseAt(words, list, 0.5), list[0]);
  assert.deepEqual(phraseAt(words, list, 0.85), list[1]);   // shown just before its first word
});
