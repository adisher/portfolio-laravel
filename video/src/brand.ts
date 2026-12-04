// Brand kit: the same tokens as the site's tailwind.config.js.
export const colors = {
  midnight: '#0D1B2A',
  midnightDark: '#06101A',
  ocean: '#1B3A4B',
  oceanLight: '#2D5A6B',
  teal: '#41EAD4',
  sunset: '#FF6B35',
  text: '#F7F9FA',
  soft: '#C3D0D8',
  muted: '#93A9B8',
};

export const font = "'Satoshi', 'Helvetica Neue', Arial, sans-serif";
/** Bundled with the renderer (video/public/mono), so code looks the same on every machine. */
export const mono = "'JetBrains Mono', 'DejaVu Sans Mono', monospace";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/**
 * Safe zones: Instagram and YouTube draw their own UI over the frame. Key
 * content stays out of the top 250 px (top bar), the bottom 480 px (caption,
 * account name, music) and the side margins; at caption height the right
 * 150 px holds the like / comment / share buttons, so captions keep 150 px
 * on both sides to stay centred.
 */
export const SAFE = {
  top: 250,
  bottom: HEIGHT - 480, // 1440
  x: 90,
  captionX: 150,
};
/** Older name, kept for the cover. */
export const SAFE_X = SAFE.x;

/** Where captions sit: the bottom of the safe area, at most two lines. */
export const CAPTION = { top: 1230, height: 200 };
/** The area above the captions for each scene's own content. */
export const STAGE = { top: SAFE.top + 20, bottom: CAPTION.top - 40 };

/** One type scale for every scene (px at 1080 wide). */
export const type = {
  display: 120, // the hook's statement
  stat: 230,    // a stat scene's number
  title: 88,    // a statement scene
  heading: 64,  // the line above a card
  caption: 76,  // spoken-word captions
  label: 40,    // small kickers ("STEP 2", "1 OF 3")
  mono: 42,     // code
};
