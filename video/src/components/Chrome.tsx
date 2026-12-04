import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { colors } from '../brand';

/** Thin teal progress bar along the top edge. */
export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 10, backgroundColor: 'rgba(255,255,255,0.08)' }} />
      <div
        style={{
          position: 'absolute', top: 0, left: 0, height: 10,
          width: `${(frame / Math.max(1, durationInFrames - 1)) * 100}%`,
          backgroundColor: colors.teal,
          boxShadow: `0 0 24px ${colors.teal}`,
        }}
      />
    </AbsoluteFill>
  );
};

