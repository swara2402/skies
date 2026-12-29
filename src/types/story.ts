export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface ChapterMeta {
  id: ChapterId;
  roman: string;
  title: string;
  subtitle: string;
  roadStop: number; // 0..1 progress along the Arctic highway
  accent: string;
  stopLabel: `STOP ${string}`;
  theme: string;
  cameraTarget: { x: number; y: number; z: number; lookX: number; lookY: number; lookZ: number };
  assets: { images: string[]; audio: string[] };
  transitionStyle:
    | 'book-fold'
    | 'cosmic-zoom'
    | 'aurora-veil'
    | 'lunar-mist'
    | 'eclipse-shadow'
    | 'starlight-streak'
    | 'midnight-still';
}

export interface StorybookPage {
  id: string;
  heading: string;
  momentLabel: string;
  body: string;
  footnote: string;
  photoDataUrl?: string;
  photoCaption?: string;
}

export interface MemoryStar {
  id: string;
  index: number;
  label: string;
  title: string;
  whenLabel: string;
  note: string;
  photoDataUrl?: string;
  photoCaption?: string;
  /** Position in percent (0..100) within the galaxy stage */
  x: number;
  y: number;
  size: 'lg' | 'md' | 'sm';
  tint: string;
}

export interface ConstellationNode {
  id: string;
  title: string;
  caption: string;
  reflection: string;
  /** Static coordinates in SVG viewBox 0 0 1000 520 */
  stars: Array<{ x: number; y: number; r: number; primary?: boolean }>;
  links: Array<[number, number]>;
  photoDataUrl?: string;
  photoCaption?: string;
}

export interface EclipsePhase {
  id: string;
  phaseName: string;
  heading: string;
  body: string;
  /** 0 = shadow approaching, 0.5 = totality, 1 = restored light */
  lightLevel: number;
  photoDataUrl?: string;
  photoCaption?: string;
}

export interface PromiseItem {
  id: string;
  label: string;
  title: string;
  body: string;
  x: number; // %
  y: number; // %
  photoDataUrl?: string;
  photoCaption?: string;
}

export interface FinalResponseOption {
  id: 'talk' | 'time' | 'slowly';
  label: string;
  gentleReply: string;
}

export interface SkiesStoryData {
  chapter1: {
    coverSubtitle: string;
    dedication: string;
    pages: StorybookPage[];
  };
  chapter2: {
    intro: string;
    stars: MemoryStar[];
  };
  chapter3: {
    intro: string;
    constellations: ConstellationNode[];
  };
  chapter4: {
    salutation: string;
    leadLine: string;
    paragraphs: string[];
    closing: string;
    photoDataUrl?: string;
    photoCaption?: string;
  };
  chapter5: {
    intro: string;
    phases: EclipsePhase[];
  };
  chapter6: {
    intro: string;
    promises: PromiseItem[];
  };
  chapter7: {
    envelopeSeal: string;
    greeting: string;
    paragraphs: string[];
    closingLine: string;
    question: string;
    reassurance: string;
    selectedResponse: 'talk' | 'time' | 'slowly' | null;
    personalReply: string;
    photoDataUrl?: string;
    photoCaption?: string;
    photoGallery?: Array<{ src: string; caption: string }>;
  };
}
