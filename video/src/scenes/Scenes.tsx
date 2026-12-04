import { AbsoluteFill, Img, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, font, SAFE, STAGE, type } from '../brand';
import { CodeCard, ImageCard, Portrait } from '../components/Media';
import { Headline, Kicker } from '../components/Headline';
import type { Format, Layout, Media, ReelProps, Scene } from '../types';

export type SceneProps = { scene: Scene; reel: ReelProps; index: number; step: number; steps: number };

/** The layout a scene uses; older scripts only have `visual`. */
export const layoutOf = (scene: Scene): Layout => {
  if (scene.type === 'end') return 'end';
  if (scene.layout) return scene.layout;
  if (scene.visual === 'code' && scene.visual_note.trim()) return 'code';
  if (scene.visual === 'portrait') return 'portrait';
  if (scene.visual === 'featured_image' || scene.visual === 'screenshot') return 'image';
  return 'statement';
};

/** The small label above a scene, by format. Only the body scenes are counted. */
export const kickerFor = (format: Format | undefined, scene: Scene, step: number, steps: number): string | null => {
  if (scene.type === 'end') return null;
  if (scene.type === 'hook') return format === 'news' ? 'News' : format === 'howto' ? 'How to' : format === 'list' && steps > 1 ? `${steps} things` : null;
  if (scene.type !== 'point') return null;
  if (format === 'list') return `${step} of ${steps}`;
  if (format === 'howto') return `Step ${step}`;
  return null;
};

/** The scene's clip or photo: its own media, else the article image for photo layouts. */
const mediaFor = (scene: Scene, reel: ReelProps): Media | null => {
  if (scene.media) return scene.media;
  return reel.featuredImage ? { src: reel.featuredImage, kind: 'image' } : null;
};

/** Fade every scene in and out over a few frames. */
const SceneFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const opacity = interpolate(frame, [0, 5, durationInFrames - 4, durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

/** The content area between the top safe zone and the captions, centred. */
const Stage: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 56 }) => (
  <AbsoluteFill
    style={{
      top: STAGE.top, height: STAGE.bottom - STAGE.top, left: SAFE.x, right: SAFE.x, width: 'auto',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap,
    }}
  >
    {children}
  </AbsoluteFill>
);

/**
 * Full-screen footage or photo with a slow push-in, darkened most where text
 * sits (top and bottom), so white type stays readable on any clip.
 */
export const FullBleed: React.FC<{ media: Media; dim?: number }> = ({ media, dim = 0.55 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const zoom = interpolate(frame, [0, durationInFrames], [1.04, 1.14]);
  const style: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})` };

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: colors.midnightDark }}>
      {media.kind === 'video'
        ? <OffthreadVideo src={staticFile(media.src)} muted style={style} />
        : <Img src={staticFile(media.src)} style={style} />}
      <AbsoluteFill style={{ backgroundColor: `rgba(6,16,26,${dim})` }} />
      {/* Extra shade behind the centred line. */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 30% at 50% 38%, rgba(6,16,26,0.55) 0%, rgba(6,16,26,0) 100%)' }} />
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, rgba(6,16,26,0.75) 0%, rgba(6,16,26,0) 28%, rgba(6,16,26,0) 52%, rgba(6,16,26,0.9) 82%, rgba(6,16,26,0.95) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

/** A soft, blurred copy of the scene's image behind cards, tying the frame together. */
const Backdrop: React.FC<{ media: Media | null }> = ({ media }) =>
  media && media.kind === 'image' ? (
    <AbsoluteFill>
      <Img src={staticFile(media.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(48px) saturate(1.2)', transform: 'scale(1.25)', opacity: 0.3 }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(13,27,42,0.35) 0%, ${colors.midnight} 88%)` }} />
    </AbsoluteFill>
  ) : null;

const Hook: React.FC<SceneProps & { kicker: string | null }> = ({ scene, reel, kicker }) => {
  const layout = layoutOf(scene);
  const media = layout === 'footage' || layout === 'image' ? mediaFor(scene, reel) : null;
  return (
    <SceneFrame>
      {media && <FullBleed media={media} />}
      <Stage gap={60}>
        {layout === 'portrait' && <Portrait src={reel.portrait} size={340} />}
        {kicker && <Kicker text={kicker} />}
        <Headline text={scene.on_screen_text} size={type.display} delay={4} />
      </Stage>
    </SceneFrame>
  );
};

const Stat: React.FC<{ scene: Scene; kicker: string | null }> = ({ scene, kicker }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 11, stiffness: 120 } });
  const number = scene.highlight?.trim() || scene.on_screen_text;
  const label = scene.highlight?.trim() ? scene.on_screen_text : '';
  const size = number.length > 6 ? type.stat * (6 / number.length) ** 0.8 : type.stat;
  return (
    <Stage gap={30}>
      {kicker && <Kicker text={kicker} />}
      <div
        style={{
          fontFamily: font, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: -size * 0.04,
          color: colors.teal, transform: `scale(${0.6 + p * 0.4})`, opacity: p,
          textShadow: '0 20px 80px rgba(65,234,212,0.35)',
        }}
      >
        {number}
      </div>
      {label && <Headline text={label} size={type.heading} delay={8} weight={700} />}
    </Stage>
  );
};

export const BodyScene: React.FC<SceneProps & { kicker: string | null }> = ({ scene, reel, kicker }) => {
  const layout = layoutOf(scene);
  const media = mediaFor(scene, reel);

  if (layout === 'footage' && media) {
    return (
      <SceneFrame>
        <FullBleed media={media} />
        <Stage>
          {kicker && <Kicker text={kicker} />}
          <Headline text={scene.on_screen_text} size={type.title} delay={4} />
        </Stage>
      </SceneFrame>
    );
  }

  if (layout === 'stat') {
    return (
      <SceneFrame>
        <Backdrop media={reel.featuredImage ? { src: reel.featuredImage, kind: 'image' } : null} />
        <Stat scene={scene} kicker={kicker} />
      </SceneFrame>
    );
  }

  if (layout === 'image' && media) {
    return (
      <SceneFrame>
        {media.kind === 'image' && <Backdrop media={media} />}
        <Stage gap={50}>
          {kicker && <Kicker text={kicker} />}
          <Headline text={scene.on_screen_text} size={type.heading} delay={4} />
          <ImageCard src={media.src} delay={8} />
        </Stage>
      </SceneFrame>
    );
  }

  if (layout === 'code' && scene.visual_note.trim()) {
    return (
      <SceneFrame>
        <Stage gap={46}>
          {kicker && <Kicker text={kicker} />}
          <Headline text={scene.on_screen_text} size={type.heading} delay={4} />
          <CodeCard code={scene.visual_note} delay={8} />
        </Stage>
      </SceneFrame>
    );
  }

  if (layout === 'portrait') {
    return (
      <SceneFrame>
        <Stage gap={56}>
          <Portrait src={reel.portrait} size={320} />
          {kicker && <Kicker text={kicker} />}
          <Headline text={scene.on_screen_text} size={type.title} delay={6} />
        </Stage>
      </SceneFrame>
    );
  }

  // statement (and any layout whose media is missing)
  return (
    <SceneFrame>
      <Stage gap={50}>
        {kicker && <Kicker text={kicker} />}
        <Headline text={scene.on_screen_text} size={type.title} delay={4} />
        <AccentBar />
      </Stage>
    </SceneFrame>
  );
};

const AccentBar: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        height: 10, borderRadius: 999, backgroundColor: colors.teal,
        width: interpolate(frame, [10, 28], [0, 200], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
      }}
    />
  );
};

export const EndScene: React.FC<SceneProps> = ({ scene, reel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pill = spring({ frame: frame - 14, fps, config: { damping: 12 } });

  return (
    <SceneFrame>
      <Stage gap={0}>
        <Portrait src={reel.portrait} size={320} />
        <div style={{ marginTop: 44, fontFamily: font, fontWeight: 900, fontSize: type.heading + 8, color: colors.text }}>{reel.brand.name}</div>
        <div style={{ marginTop: 6, fontFamily: font, fontWeight: 500, fontSize: type.label, color: colors.muted }}>{reel.brand.role}</div>
        <div
          style={{
            marginTop: 56, padding: '28px 54px', borderRadius: 999, backgroundColor: colors.teal,
            fontFamily: font, fontWeight: 900, fontSize: 50, color: colors.midnight, textAlign: 'center',
            transform: `scale(${pill})`, boxShadow: '0 20px 60px rgba(65,234,212,0.35)',
          }}
        >
          {scene.on_screen_text || 'Full article: link in bio'}
        </div>
        <div style={{ marginTop: 36, fontFamily: font, fontWeight: 700, fontSize: type.label, color: colors.soft }}>{reel.brand.handle}</div>
      </Stage>
    </SceneFrame>
  );
};

/** Draws one scene by its type and layout, with the format's label. */
export const SceneView: React.FC<SceneProps> = (props) => {
  const kicker = kickerFor(props.reel.format, props.scene, props.step, props.steps);
  if (props.scene.type === 'end') return <EndScene {...props} />;
  if (props.scene.type === 'hook') return <Hook {...props} kicker={kicker} />;
  return <BodyScene {...props} kicker={kicker} />;
};
