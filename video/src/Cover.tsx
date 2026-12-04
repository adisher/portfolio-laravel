import { AbsoluteFill } from 'remotion';
import { colors, font, SAFE, STAGE, type } from './brand';
import { Background } from './components/Background';
import { Portrait } from './components/Media';
import { FullBleed } from './scenes/Scenes';
import { loadBrandFonts } from './fonts';
import type { ReelProps } from './types';

loadBrandFonts();

/**
 * Thumbnail for Instagram's grid and YouTube: the hook in big type, inside
 * the safe area (the grid crops a 9:16 cover to its middle 3:4).
 */
export const Cover: React.FC<ReelProps> = (props) => {
  const hookScene = props.scenes.find((s) => s.type === 'hook');
  const hook = hookScene?.on_screen_text || props.title;
  const words = hook.split(/\s+/).filter(Boolean);
  const media = hookScene?.media ?? null;

  return (
    <AbsoluteFill>
      <Background />
      {media && <FullBleed media={media} dim={0.5} />}
      <AbsoluteFill
        style={{
          top: STAGE.top, height: STAGE.bottom - STAGE.top, left: SAFE.x, right: SAFE.x, width: 'auto',
          alignItems: 'center', justifyContent: 'center', textAlign: 'center',
        }}
      >
        {!media && <Portrait src={props.portrait} size={320} delay={-30} />}
        <div
          style={{
            marginTop: 60, fontFamily: font, fontWeight: 900, fontSize: type.display, lineHeight: 1.02, letterSpacing: -2.4,
            display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 28px',
          }}
        >
          {words.map((w, i) => (
            <span key={i} style={{ color: /\d/.test(w) ? colors.teal : colors.text }}>{w}</span>
          ))}
        </div>
        <div style={{ marginTop: 50, height: 12, width: 220, borderRadius: 999, backgroundColor: colors.teal }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
