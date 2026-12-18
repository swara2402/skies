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
  | 'aurora'
  | 'moon'
  | 'eclipse'
  | 'wishes'
  | 'possibility'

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
    subtitle: 'Chapter 01 · Reading where our story began',
    description: 'A book-like first chapter, looking back at how this story began.',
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
    subtitle: 'Chapter 02 · A sky full of memories',
    description: 'A star-gazing experience where each star can hold a real memory.',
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
    subtitle: 'Chapter 03 · Constellations beneath the aurora',
    description: 'A still night sky: real constellation patterns beneath a natural aurora display.',
    roadId: 'main',
    roadDistance: 965,
    baySide: 'left',
    bayOffset: 5.8,
    approachRadius: 95,
    parkRadius: 10.5,
    contentType: 'aurora',
    optional: false,
  },
  {
    id: 'how_i_see_you',
    order: 4,
    title: 'How I See You',
    subtitle: 'Chapter 04 · The Moon',
    description: 'A moonlit chapter for the qualities and little things admired about him.',
    roadId: 'main',
    roadDistance: 1265,
    baySide: 'right',
    bayOffset: 5.8,
    approachRadius: 95,
    parkRadius: 10.5,
    contentType: 'moon',
    optional: false,
  },
  {
    id: 'my_mistakes_and_im_sorry',
    order: 5,
    title: "My Mistakes & I'm Sorry",
    subtitle: 'Chapter 05 · The Eclipse',
    description: 'One continuous eclipse experience: acknowledge the mistakes as the shadow moves across the light, then offer a sincere apology as the eclipse passes.',
    roadId: 'main',
    roadDistance: 1505,
    baySide: 'right',
    bayOffset: 5.8,
    approachRadius: 95,
    parkRadius: 10.5,
    contentType: 'eclipse',
    optional: false,
  },
  {
    id: 'my_promise',
    order: 6,
    title: 'My Promise',
    subtitle: 'Chapter 06 · Wishes beneath shooting stars',
    description: 'Shooting stars represent wishes for the future and the promises meant to be lived out.',
    roadId: 'main',
    roadDistance: 1690,
    baySide: 'right',
    bayOffset: 5.8,
    approachRadius: 65,
    parkRadius: 10.5,
    contentType: 'wishes',
    optional: false,
  },
  {
    id: 'the_possibility_of_us',
    order: 7,
    title: 'The Possibility of Us',
    subtitle: 'Chapter 07 · A future we could choose',
    description: 'The final invitation: why she still chooses him, what she hopes they could build, and why another chance could be meaningful—without pressure or assumptions.',
    roadId: 'main',
    roadDistance: 1845,
    baySide: 'right',
    bayOffset: 0,
    approachRadius: 75,
    parkRadius: 13.0,
    contentType: 'possibility',
    optional: false,
    isFinal: true,
  },
]
