export type ProjectCategory =
  | 'All'
  | 'Instagram Reels'
  | 'Talking Head Reels'
  | 'Shorts & Trends';

export interface FilmProject {
  id: string;
  index: string;
  title: string;
  client: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  duration: string;
  aspect: string;
  fps: string;
  camera: string;
  lens: string;
  colorSpace: string;
  palette: {
    bg: string;
    mid: string;
    accent: string;
    glow: string;
    horizon: string;
  };
  mood:
    | 'noir'
    | 'desert'
    | 'neon-rain'
    | 'alpine'
    | 'studio-gold'
    | 'minimal'
    | 'ocean'
    | 'prism'
    | 'city-dusk';
  synopsis: string;
  deliverables: string[];
  stats: { label: string; value: string }[];
  videoSrc?: string;
}

export interface InstagramReelSample {
  id: string;
  label: string;
  title: string;
  description: string;
  url: string;
  embedUrl: string;
}

export const INSTAGRAM_REELS: InstagramReelSample[] = [
  {
    id: 'ig-reel-01',
    label: 'Sample Reel 01',
    title: 'Instagram Reel Edit',
    description: 'Replace with a short description of your sample reel.',
    url: '#',
    embedUrl: '',
  },
  {
    id: 'ig-reel-02',
    label: 'Sample Reel 02',
    title: 'Instagram Reel Showcase',
    description: 'Replace with a short description of your sample reel.',
    url: '#',
    embedUrl: '',
  },
];

export const CATEGORIES: ProjectCategory[] = [
  'All',
  'Instagram Reels',
  'Talking Head Reels',
  'Shorts & Trends',
];

/**
 * Demo placeholder entries for 3 short-form edits (9:16 Reels & Shorts).
 * Swap titles, descriptions, specs, and videoSrc links with your own projects.
 */
export const PROJECTS: FilmProject[] = [
  {
    id: 'reel-01-cinematic',
    index: '01',
    title: 'SAMPLE REEL 01',
    client: 'Client / Project 01',
    category: 'Instagram Reels',
    year: '2026',
    duration: '00:00',
    aspect: '9:16',
    fps: '60 FPS',
    camera: 'Camera Placeholder',
    lens: 'Lens Placeholder',
    colorSpace: 'Color Grade Placeholder',
    palette: {
      bg: '#080b11',
      mid: '#182235',
      accent: '#e2be72',
      glow: '#f5dfa8',
      horizon: '#283652',
    },
    mood: 'ocean',
    synopsis:
      'Replace this text with a brief summary of the reel, editing style, pacing approach, and final outcome for the client.',
    deliverables: ['9:16 Vertical Cut', 'Speed Ramps', 'Color Grade', 'Beat Sync'],
    stats: [
      { label: 'Project', value: 'Reel 01' },
      { label: 'Type', value: 'Sample 01' },
      { label: 'Format', value: '9:16' },
    ],
  },
  {
    id: 'reel-02-talking-head',
    index: '02',
    title: 'SAMPLE REEL 02',
    client: 'Client / Project 02',
    category: 'Talking Head Reels',
    year: '2026',
    duration: '00:00',
    aspect: '9:16',
    fps: '30 FPS',
    camera: 'Camera Placeholder',
    lens: 'Lens Placeholder',
    colorSpace: 'Color Grade Placeholder',
    palette: {
      bg: '#090d14',
      mid: '#1b2434',
      accent: '#e2be72',
      glow: '#c9a04c',
      horizon: '#2c3950',
    },
    mood: 'city-dusk',
    synopsis:
      'Replace this text with a brief summary of the talking-head edit, caption style, motion graphics, and audio cleanup.',
    deliverables: ['Hook Cut', 'Animated Captions', 'Motion Callouts', 'Voice Cleanup'],
    stats: [
      { label: 'Project', value: 'Reel 02' },
      { label: 'Type', value: 'Sample 02' },
      { label: 'Format', value: '9:16' },
    ],
  },
  {
    id: 'reel-03-beat-sync',
    index: '03',
    title: 'SAMPLE REEL 03',
    client: 'Client / Project 03',
    category: 'Shorts & Trends',
    year: '2026',
    duration: '00:00',
    aspect: '9:16',
    fps: '60 FPS',
    camera: 'Camera Placeholder',
    lens: 'Lens Placeholder',
    colorSpace: 'Color Grade Placeholder',
    palette: {
      bg: '#0a0e16',
      mid: '#1e283b',
      accent: '#f5dfa8',
      glow: '#b8903e',
      horizon: '#303f59',
    },
    mood: 'alpine',
    synopsis:
      'Replace this text with a brief summary of the short edit, beat-synced transitions, typography, and sound effects.',
    deliverables: ['Beat-Matched Cuts', 'Sound Effects', 'Trend Pacing', 'HD Export'],
    stats: [
      { label: 'Project', value: 'Reel 03' },
      { label: 'Type', value: 'Sample 03' },
      { label: 'Format', value: '9:16' },
    ],
  },
];

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  turnaround: string;
  startingPrice: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'instagram-reels',
    index: '01',
    title: 'Instagram Reels Editing',
    tagline: '9:16 Vertical Cuts',
    description:
      'Scroll-stopping Reels edited strictly for vertical viewing with crisp pacing, clean cuts, and smooth storytelling flow.',
    deliverables: [
      'Hook-focused first 3 seconds',
      'Tight, rhythmic pacing',
      'Reels-safe caption framing',
      '1080×1920 crisp export',
    ],
    turnaround: '24–48 Hrs',
    startingPrice: 'Starter Friendly',
  },
  {
    id: 'shorts-hooks',
    index: '02',
    title: 'Shorts & Viral Hooks',
    tagline: 'Retention-First Short-Form',
    description:
      'Short vertical edits built to keep viewers watching to the loop using punchy jump cuts, visual pattern breaks, and strong hooks.',
    deliverables: [
      'Attention-grabbing intro edit',
      'Tight silence removal',
      'Clean zoom & punch-in timing',
      'Ready for Reels & Shorts',
    ],
    turnaround: '24–48 Hrs',
    startingPrice: 'Starter Friendly',
  },
  {
    id: 'captions-kinetic',
    index: '03',
    title: 'Captions & Kinetic Text',
    tagline: 'Readable Motion Subtitles',
    description:
      'Clean, modern animated captions that match your brand vibe and make every spoken line effortless to follow on mute.',
    deliverables: [
      'Word-by-word styled captions',
      'Highlighted keyword accents',
      'Custom font & color match',
      'Zero clutter layout',
    ],
    turnaround: '24 Hrs',
    startingPrice: 'Custom Quote',
  },
  {
    id: 'transitions-ramps',
    index: '04',
    title: 'Transitions & Speed Ramps',
    tagline: 'Beat-Synced Flow',
    description:
      'Seamless match cuts, motion whips, and smooth speed ramps timed directly to the beat for polished vertical storytelling.',
    deliverables: [
      'Beat-accurate speed ramps',
      'Clean match transitions',
      'Subtle motion blur polish',
      'Natural pacing control',
    ],
    turnaround: '24–48 Hrs',
    startingPrice: 'Starter Friendly',
  },
  {
    id: 'color-grading',
    index: '05',
    title: 'Color Grading for Reels',
    tagline: 'Balanced Mobile-Ready Look',
    description:
      'Clean contrast, accurate skin tones, and cohesive mood grading optimized to look sharp on phone OLED screens.',
    deliverables: [
      'Exposure & color balance',
      'Natural skin tone polish',
      'Consistent reel mood',
      'Rec.709 phone-ready output',
    ],
    turnaround: '24 Hrs',
    startingPrice: 'Custom Quote',
  },
  {
    id: 'sound-sync',
    index: '06',
    title: 'Sound Design & Beat Sync',
    tagline: 'Crisp Audio & SFX',
    description:
      'Subtle whooshes, risers, gentle noise cleanup, and tight audio leveling so every short-form cut hits harder.',
    deliverables: [
      'Music & beat alignment',
      'Voice clarity & leveling',
      'Tasteful SFX layers',
      'Noise reduction cleanup',
    ],
    turnaround: '24 Hrs',
    startingPrice: 'Starter Friendly',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Send Raw Clips',
    desc: 'Share your vertical footage, audio track or reference reel via Google Drive or link.',
  },
  {
    step: '02',
    title: 'Hook & Pacing Cut',
    desc: 'I shape the first 3-second hook, trim dead air, and lock the reel rhythm to the audio.',
  },
  {
    step: '03',
    title: 'Captions, Motion & SFX',
    desc: 'I add clean animated captions, smooth transitions, color balance, and crisp sound effects.',
  },
  {
    step: '04',
    title: 'Ready-to-Post Reel',
    desc: 'Get a sharp 9:16 export optimized for uploading straight to Instagram Reels or Shorts.',
  },
];

export interface StrengthItem {
  id: string;
  title: string;
  desc: string;
}

export const STRENGTHS: StrengthItem[] = [
  {
    id: 'turnaround',
    title: 'Fast Turnaround',
    desc: 'Because I focus strictly on short-form Reels & Shorts, edits move fast — typically delivered within 24 to 48 hours.',
  },
  {
    id: 'rhythm',
    title: 'Built for Retention',
    desc: 'Every hook, caption pop, zoom, and sound cue is timed to hold mobile viewer attention from the first second to the replay.',
  },
  {
    id: 'communication',
    title: 'Direct Communication',
    desc: 'No agency delays. Message me directly on WhatsApp, Instagram, or email for quick feedback and smooth revisions.',
  },
];

export const ABOUT_INFO = {
  brand: 'YOUR BRAND',
  name: 'YOUR NAME',
  role: 'Short-Form Video Editor · Reels & Shorts Only',
  tagline: 'Captions • Motion • Storytelling',
  location: 'Your Location / Remote Worldwide',
  experience: 'Your Experience',
  projectsCompleted: 'X Reels',
  focus: '9:16 Reels Only',
  turnaround: '24–48 Hrs',
  statement:
    'Replace this paragraph with your own short introduction. Highlight your editing focus, the type of 9:16 Instagram Reels and Shorts you create, and how you help creators and brands hold viewer attention.',
  toolkit: [
    'Premiere Pro',
    'After Effects',
    'CapCut Desktop',
    'DaVinci Resolve',
    'Motion Captions',
    'Sound Sync & SFX',
  ],
};
