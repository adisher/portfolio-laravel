import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { FPS } from './brand';
import { Background } from './components/Background';
import { ProgressBar } from './components/Chrome';
import { Captions } from './components/Captions';
import { SceneView } from './scenes/Scenes';
import { loadBrandFonts } from './fonts';
import type { ReelProps } from './types';

loadBrandFonts();

const sceneFrames = (seconds: number) => Math.max(1, Math.round(seconds * FPS));

/** Total length: every scene plus half a second to let the end card breathe. */
export const reelFrames = (props: ReelProps) =>
  props.scenes.reduce((total, s) => total + sceneFrames(s.duration_seconds), 0) + Math.round(FPS / 2);

export const Reel: React.FC<ReelProps> = (props) => {
  let from = 0;
  let step = 0;
  const steps = props.scenes.filter((s) => s.type === 'point').length;

  return (
    <AbsoluteFill>
      <Background />
      {props.voice && <Audio src={staticFile(props.voice)} />}

      {props.scenes.map((scene, index) => {
        const frames = sceneFrames(scene.duration_seconds);
        const start = from;
        from += frames;
        if (scene.type === 'point') step += 1;
        const isLast = index === props.scenes.length - 1;

        return (
          <Sequence key={index} from={start} durationInFrames={frames + (isLast ? Math.round(FPS / 2) : 0)} name={`${index + 1}. ${scene.type}`}>
            <SceneView scene={scene} reel={props} index={index} step={step} steps={steps} />
            {/* The hook's big statement is the frame; the end card speaks for itself. */}
            {scene.type !== 'end' && scene.type !== 'hook' && <Captions words={scene.words} />}
          </Sequence>
        );
      })}

      <ProgressBar />
    </AbsoluteFill>
  );
};
