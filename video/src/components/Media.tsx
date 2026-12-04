import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, mono, type } from '../brand';

export const Portrait: React.FC<{ src: string | null; size: number; delay?: number }> = ({ src, size, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 120 } });

  return (
    <div
      style={{
        width: size, height: size, borderRadius: 999, padding: 8,
        background: `conic-gradient(from ${frame * 2}deg, ${colors.teal}, ${colors.oceanLight}, ${colors.sunset}, ${colors.teal})`,
        transform: `scale(${p})`, boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
      }}
    >
      {src ? (
        <Img src={staticFile(src)} style={{ width: '100%', height: '100%', borderRadius: 999, objectFit: 'cover', border: `6px solid ${colors.midnight}` }} />
      ) : (
        <div style={{ width: '100%', height: '100%', borderRadius: 999, backgroundColor: colors.ocean }} />
      )}
    </div>
  );
};

/**
 * A framed image that slowly zooms (Ken Burns), for article/product visuals.
 * 16:9 by default, the shape of most article and product images, so little
 * gets cropped.
 */
export const ImageCard: React.FC<{ src: string; height?: number; delay?: number }> = ({ src, height, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 16 } });
  const zoom = interpolate(frame, [0, durationInFrames], [1.02, 1.12]);

  return (
    <div
      style={{
        width: '100%', height, aspectRatio: height ? undefined : '16 / 9', borderRadius: 36, overflow: 'hidden',
        border: `3px solid rgba(65,234,212,0.35)`, boxShadow: '0 40px 90px rgba(0,0,0,0.55)',
        opacity: p, transform: `translateY(${(1 - p) * 60}px)`,
      }}
    >
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})` }} />
    </div>
  );
};

/**
 * Editor-style card for a short code snippet. Lines never wrap: the type
 * shrinks to fit the longest line (down to 30 px), so line numbers stay
 * lined up. At most 8 lines.
 */
export const CodeCard: React.FC<{ code: string; delay?: number }> = ({ code, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 16 } });
  // JetBrains Mono is 0.6 em wide; the card's text area is about 830 px.
  // Scripts keep lines short; a line longer than fits at 26 px is cut.
  const fits = Math.floor(830 / (26 * 0.6)) - 4;
  const lines = code.replace(/\t/g, '  ').split('\n').slice(0, 8)
    .map((l) => (l.length > fits ? l.slice(0, fits - 1) + '…' : l));
  const longest = Math.max(10, ...lines.map((l) => l.length + 4));
  const size = Math.max(26, Math.min(type.mono, Math.floor(830 / (longest * 0.6))));

  return (
    <div
      style={{
        width: '100%', borderRadius: 32, overflow: 'hidden', backgroundColor: colors.midnightDark,
        border: `3px solid rgba(65,234,212,0.35)`, boxShadow: '0 40px 90px rgba(0,0,0,0.55)',
        opacity: p, transform: `translateY(${(1 - p) * 60}px)`,
      }}
    >
      <div style={{ display: 'flex', gap: 14, padding: '22px 28px', backgroundColor: colors.ocean }}>
        {[colors.sunset, '#F5C451', colors.teal].map((c) => (
          <div key={c} style={{ width: 22, height: 22, borderRadius: 999, backgroundColor: c }} />
        ))}
      </div>
      <div style={{ padding: '30px 30px 36px', fontFamily: mono, fontWeight: 500, fontSize: size, lineHeight: 1.5, color: colors.soft, whiteSpace: 'pre', overflow: 'hidden' }}>
        {lines.map((line, i) => {
          const shown = interpolate(frame - delay - 6 - i * 4, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          const comment = /^\s*(\/\/|#|--)/.test(line);
          return (
            <div key={i} style={{ opacity: shown, color: comment ? colors.muted : colors.soft }}>
              <span style={{ color: colors.oceanLight, marginRight: size * 0.8 }}>{String(i + 1).padStart(2, ' ')}</span>
              {line || ' '}
            </div>
          );
        })}
      </div>
    </div>
  );
};
