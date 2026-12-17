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

export const MILESTONES: MilestoneDef[] = [
  {
    id: 'city_memories',
    order: 1,
    title: 'Do You Remember?',
    subtitle: 'Location 02 · The City',
    description: 'Pull into a quiet city-side bay and revisit the ordinary moments that became memories.',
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
    id: 'bridge_memories',
    order: 1,
    title: 'Things I Remember',
    subtitle: 'Location 03 · The Bridge Overlook',
    description: 'Pull into the bay by the bridge lights to revisit shared moments and photographs.',
    roadId: 'main',
    roadDistance: 685,
    baySide: 'right',
    bayOffset: 5.8,
    approachRadius: 95,
    parkRadius: 10.5,
    contentType: 'constellations',
    optional: false,
  },
  {
    id: 'memory_lane_stars',
    order: 2,
    title: 'Little Things About You',
    subtitle: 'Location 04 · Memory Lane',
    description: 'A quiet pull-off under the clearing sky. Park to explore constellations and voice notes.',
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
    id: 'forest_reflection',
    order: 3,
    title: 'What I Understand Now',
    subtitle: 'Location 05 · The Forest Highway',
    description: 'A sheltered bay among the pines. Slow down and park to read the quiet reflection.',
    roadId: 'main',
    roadDistance: 1265,
    baySide: 'right',
    bayOffset: 5.8,
    approachRadius: 95,
    parkRadius: 10.5,
    contentType: 'accountability',
    optional: false,
  },
  {
    id: 'mountain_future',
    order: 4,
    title: 'Roads We Could Take',
    subtitle: 'Location 06 · The Mountain Road',
    description: 'A mountain turnout above the mist. Park to read thoughts for the road ahead.',
    roadId: 'main',
    roadDistance: 1505,
    baySide: 'right',
    bayOffset: 5.8,
    approachRadius: 95,
    parkRadius: 10.5,
    contentType: 'future',
    optional: false,
  },
  {
    id: 'final_overlook',
    order: 5,
    title: 'Somewhere Under the Same Stars',
    subtitle: 'Location 07 · The Final Viewpoint',
    description: 'The mountain overlook. Pull into the final bay to switch off the engine and read the letter.',
    roadId: 'main',
    roadDistance: 1845,
    baySide: 'right',
    bayOffset: 0,
    approachRadius: 110,
    parkRadius: 13.0,
    contentType: 'letter',
    optional: false,
    isFinal: true,
  },
  // Optional side-road discoveries
  {
    id: 'side_harbor',
    order: 10,
    title: 'The Harbor Detour',
    subtitle: 'Side Road · City Edge',
    description: 'An optional quiet pull-off overlooking the city water.',
    roadId: 'harbor_detour',
    roadDistance: 95,
    baySide: 'right',
    bayOffset: 4.8,
    approachRadius: 70,
    parkRadius: 9.5,
    contentType: 'side_memory',
    optional: true,
  },
  {
    id: 'side_clearing',
    order: 11,
    title: 'The Ridge Clearing',
    subtitle: 'Side Road · Mountain Ridge',
    description: 'An optional star-viewing clearing above the tree line.',
    roadId: 'star_clearing',
    roadDistance: 95,
    baySide: 'left',
    bayOffset: 4.8,
    approachRadius: 70,
    parkRadius: 9.5,
    contentType: 'constellations',
    optional: true,
  },
]
