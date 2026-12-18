export type MilestoneState =
  | 'LOCKED'
  | 'APPROACHING'
  | 'AVAILABLE'
  | 'PARKING'
  | 'PARKED'
  | 'EXPLORING'
  | 'COMPLETED'
  | 'RESUMABLE'

export type MilestoneContentType =
  | 'memories'
  | 'city'
  | 'accountability'
  | 'constellations'
  | 'reflection'
  | 'future'
  | 'letter'
  | 'side_memory'

export interface MilestoneDef {
  id: string
  order: number
  title: string
  subtitle: string
  description: string
  roadId: 'main' | 'harbor_detour' | 'star_clearing'
  /** Approximate distance along its road */
  roadDistance: number
  /** Side of the road for the parking bay */
  baySide: 'left' | 'right'
  /** Lateral offset from road center to parking bay center (meters) */
  bayOffset: number
  /** Trigger radius for approaching state (meters) */
  approachRadius: number
  /** Parking bay acceptance radius (meters) */
  parkRadius: number
  contentType: MilestoneContentType
  optional: boolean
  isFinal?: boolean
}

/**
 * The seven story chapters are the only stops shown in the route roadmap.
 * Existing road geometry and the established parking positions are preserved;
 * the apology stop is added on the final mountain approach.
 */
export const MILESTONES: MilestoneDef[] = [
  {
    id: 'where_it_all_began',
    order: 1,
    title: 'Where It All Began',
    subtitle: 'Chapter 01 · The beginning',
    description: 'The first chapter of this story.',
    roadId: 'main',
    roadDistance: 365,
    baySide: 'right',
    bayOffset: 5.8,
    approachRadius: 95,
    parkRadius: 10.5,
    contentType: 'city',
    optional: false,
  },
  {
    id: 'our_memories',
    order: 2,
    title: 'Our Memories',
    subtitle: 'Chapter 02 · The moments we shared',
    description: 'A chapter for the memories that belong to this story.',
    roadId: 'main',
    roadDistance: 685,
    baySide: 'right',
    bayOffset: 5.8,
    approachRadius: 95,
    parkRadius: 10.5,
    contentType: 'memories',
    optional: false,
  },
  {
    id: 'what_makes_us_special',
    order: 3,
    title: 'What Makes Us Special',
    subtitle: 'Chapter 03 · The connection between us',
    description: 'A chapter about what makes this connection meaningful.',
    roadId: 'main',
    roadDistance: 965,
    baySide: 'left',
    bayOffset: 5.8,
    approachRadius: 95,
    parkRadius: 10.5,
    contentType: 'reflection',
    optional: false,
  },
  {
    id: 'how_i_see_you',
    order: 4,
    title: 'How I See You',
    subtitle: 'Chapter 04 · The person I see',
    description: 'A chapter about the things admired and appreciated in him.',
    roadId: 'main',
    roadDistance: 1265,
    baySide: 'right',
    bayOffset: 5.8,
    approachRadius: 95,
    parkRadius: 10.5,
    contentType: 'constellations',
    optional: false,
  },
  {
    id: 'my_mistakes',
    order: 5,
    title: 'My Mistakes',
    subtitle: 'Chapter 05 · Taking responsibility',
    description: 'An honest look at what went wrong and what should have been handled differently.',
    roadId: 'main',
    roadDistance: 1505,
    baySide: 'right',
    bayOffset: 5.8,
    approachRadius: 95,
    parkRadius: 10.5,
    contentType: 'reflection',
    optional: false,
  },
  {
    id: 'im_sorry',
    order: 6,
    title: "I'm Sorry",
    subtitle: 'Chapter 06 · My apology',
    description: 'A sincere apology, without excuses or pressure.',
    roadId: 'main',
    roadDistance: 1690,
    baySide: 'right',
    bayOffset: 5.8,
    approachRadius: 65,
    parkRadius: 10.5,
    contentType: 'accountability',
    optional: false,
  },
  {
    id: 'my_promise',
    order: 7,
    title: 'My Promise',
    subtitle: 'Chapter 07 · A promise, and a question',
    description: 'The final chapter: a promise about the care and effort to bring forward, ending with “Should we start again?”',
    roadId: 'main',
    roadDistance: 1845,
    baySide: 'right',
    bayOffset: 0,
    approachRadius: 75,
    parkRadius: 13.0,
    contentType: 'letter',
    optional: false,
    isFinal: true,
  },
]
