export type Visual = 'featured_image' | 'portrait' | 'screenshot' | 'text' | 'code';
export type SceneType = 'hook' | 'context' | 'point' | 'end';

/**
 * The reel's format, chosen per article by the script writer. It decides the
 * small labels above each scene (numbers for a list, steps for a how-to) and
 * which layouts suit it; the look is the same across formats.
 */
export type Format = 'news' | 'list' | 'howto' | 'story';

/**
 * How one scene fills the frame.
 * - statement: one short line in big type (the hook is always drawn this way)
 * - footage:   full-screen clip or photo, darkened, with the line over it
 * - image:     the article's image (or a screenshot) as a framed card
 * - stat:      one big number with a short label
 * - code:      a readable code card
 * - portrait:  the owner's photo with the line
 * - end:       the end card
 */
export type Layout = 'statement' | 'footage' | 'image' | 'stat' | 'code' | 'portrait' | 'end';

/** A spoken word, timed in seconds from the start of its scene. */
export type Word = { text: string; start: number; end: number };

/** A clip or photo for the scene (stock footage, a screenshot). Paths are relative to video/public. */
export type Media = { src: string; kind: 'image' | 'video' };

export type Scene = {
  type: SceneType;
  on_screen_text: string;
  voice_line: string;
  /** Older scripts: what to show. Newer ones set `layout`. */
  visual: Visual;
  visual_note: string;
  layout?: Layout;
  /** The big number of a stat scene ("50,000", "90%"). */
  highlight?: string;
  media?: Media | null;
  duration_seconds: number;
  words: Word[];
};

export type ReelProps = {
  title: string;
  format?: Format;
  scenes: Scene[];
  /** Paths relative to video/public (passed to staticFile), or null. */
  voice: string | null;
  featuredImage: string | null;
  portrait: string | null;
  brand: { name: string; role: string; handle: string };
};
