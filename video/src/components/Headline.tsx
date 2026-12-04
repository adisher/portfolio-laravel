import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, font } from '../brand';

/**
 * A big line, revealed word by word, always centred. Words with a digit are
 * drawn in teal so numbers stand out.
 */
export const Headline: React.FC<{ text: string; size: number; delay?: number; weight?: number }> = ({
  text, size, delay = 0, weight = 900,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <div
      style={{
        fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.04,
        letterSpacing: -size * 0.02, color: colors.text, textAlign: 'center',
        display: 'flex', flexWrap: 'wrap', gap: `0 ${size * 0.24}px`, justifyContent: 'center',
        textShadow: '0 6px 30px rgba(6,16,26,0.6)',
      }}
    >
      {words.map((w, i) => {
        const p = spring({ frame: frame - delay - i * 3, fps, config: { damping: 14, stiffness: 160 } });
        return (
          <span
            key={i}
            style={{
              display: 'inline-block', opacity: p,
              transform: `translateY(${(1 - p) * 36}px)`,
              color: /\d/.test(w) ? colors.teal : colors.text,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Small uppercase label above a scene: "STEP 2", "1 OF 3", "NEWS". */
export const Kicker: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 16 } });

  return (
    <div
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 14, padding: '10px 24px', borderRadius: 999,
        border: `2px solid rgba(65,234,212,0.55)`, backgroundColor: 'rgba(6,16,26,0.55)',
        fontFamily: font, fontWeight: 900, fontSize: 40, letterSpacing: 4, color: colors.teal,
        textTransform: 'uppercase', opacity: p, transform: `scale(${0.85 + p * 0.15})`,
      }}
    >
      <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: colors.teal }} />
      {text}
    </div>
  );
};
