import { continueRender, delayRender, staticFile } from 'remotion';

// Satoshi ships with the site (public/fonts/satoshi); the render job copies it
// into video/public/fonts. JetBrains Mono (OFL) is bundled in video/public/mono.
// Hold the first frame until the faces are loaded.
const faces: Array<[string, string, string]> = [
  ['Satoshi', 'fonts/satoshi/Satoshi-Regular.woff2', '400'],
  ['Satoshi', 'fonts/satoshi/Satoshi-Medium.woff2', '500'],
  ['Satoshi', 'fonts/satoshi/Satoshi-Bold.woff2', '700'],
  ['Satoshi', 'fonts/satoshi/Satoshi-Black.woff2', '900'],
  ['JetBrains Mono', 'mono/JetBrainsMono-Medium.woff2', '500'],
  ['JetBrains Mono', 'mono/JetBrainsMono-Bold.woff2', '700'],
];

let started = false;

export const loadBrandFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;

  const handle = delayRender('Loading fonts');
  Promise.all(
    faces.map(([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(file)}) format('woff2')`, { weight });
      (document.fonts as unknown as { add: (f: FontFace) => void }).add(face);
      return face.load();
    }),
  )
    .catch(() => undefined) // fall back to system fonts rather than fail the render
    .finally(() => continueRender(handle));
};
