import { useMemo } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CAPTION, colors, font, SAFE, type } from '../brand';
import type { Word } from '../types';
import { captionText, currentWordIndex, phraseAt, phrases } from './captionTiming';

/**
 * Spoken-word captions, a short phrase at a time, centred above the platform
 * UI, with the word being said in teal. The script's own spelling is kept
 * (no capitals forced on names like GPT-5.6), end punctuation is dropped.
 */
export const Captions: React.FC<{ words: Word[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const list = useMemo(() => phrases(words), [words]);

  if (!words.length) return null;
  const phrase = phraseAt(words, list, t);
  if (!phrase) return null;

  const current = currentWordIndex(words, t);
  const shownAt = Math.round(Math.max(0, words[phrase.from].start - 0.1) * fps);
  const pop = spring({ frame: frame - shownAt, fps, config: { damping: 15, stiffness: 220 } });

  return (
    <div
      style={{
        position: 'absolute', left: SAFE.captionX, right: SAFE.captionX, top: CAPTION.top, height: CAPTION.height,
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
      }}
    >
      <div
        style={{
          display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px',
          fontFamily: font, fontWeight: 900, fontSize: type.caption, lineHeight: 1.1, letterSpacing: -0.5,
          textAlign: 'center', transform: `translateY(${(1 - pop) * 18}px) scale(${0.96 + pop * 0.04})`, opacity: pop,
        }}
      >
        {words.slice(phrase.from, phrase.to).map((w, i) => {
          const index = phrase.from + i;
          const active = index === current;
          return (
            <span
              key={index}
              style={{
                color: active ? colors.teal : colors.text,
                display: 'inline-block',
                // A dark edge that keeps white text readable over any footage.
                textShadow: '0 0 3px rgba(6,16,26,0.9), 0 6px 24px rgba(6,16,26,0.85)',
                WebkitTextStroke: '1.5px rgba(6,16,26,0.55)',
              }}
            >
              {captionText(w.text)}
            </span>
          );
        })}
      </div>
    </div>
  );
};
