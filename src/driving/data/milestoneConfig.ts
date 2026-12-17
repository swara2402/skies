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
    title: 'First Light',
    subtitle: 'Location 02 · The City Edge',
    description: 'Leave the city glow behind. Pull into the first quiet bay, revisit the little moments, and notice how distant starlight carries the past into the present.',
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
    order: 2,
    title: 'Connecting the Dots',
    subtitle: 'Location 03 · The Bridge Observatory',
    description: 'Park beneath the open sky. Explore the telescope targets and connect memory stars into a constellation that belongs to this story.',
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
    order: 3,
    title: 'The Things That Change Us',
    subtitle: 'Location 04 · Memory Lane',
    description: 'Rain softens the road. Stop for a quiet reflection on change, beginnings and the nebulae where new stars take shape.',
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
    order: 4,
    title: 'Our Own Orbits',
    subtitle: 'Location 05 · The Forest Highway',
    description: 'A sheltered bay among the pines. Reflect on space, gravity, closeness and the paths we choose to take.',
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
    order: 5,
    title: 'A Wider Universe',
    subtitle: 'Location 06 · The Mountain Road',
    description: 'Climb above the trees. Look toward the planets and the Milky Way, then consider how much of the universe is still waiting to be discovered.',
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
    order: 6,
    title: 'Under the Same Sky',
    subtitle: 'Location 07 · The Final Viewpoint',
    description: 'Reach the final overlook, switch off the engine, and see every discovered memory star gathered into one quiet constellation.',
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
