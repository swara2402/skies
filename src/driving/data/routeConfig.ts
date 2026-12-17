export type Vec3Tuple = [number, number, number]

export interface RouteRegion {
  id: string
  name: string
  region: string
  startDist: number
  endDist: number
}

export interface SideRoadDef {
  id: string
  name: string
  subtitle: string
  /** Distance along main route where the side road forks off */
  forkMainDist: number
  /** Distance along main route where the side road rejoins */
  rejoinMainDist: number
  /** Interior control points between fork and rejoin */
  midPoints: Vec3Tuple[]
  /** Offset side for signage */
  forkDirection: 'left' | 'right'
  halfWidth: number
}

/**
 * Main continuous route (~1,860m) from Starting Point (0,0,0) to Mountain Overlook.
 * 1 unit = 1 meter.
 */
export const MAIN_ROUTE_POINTS: Vec3Tuple[] = [
  // Location 01: Starting Point (quiet residential street, flat)
  [0, 0, 0],
  [0, 0, -55],
  [2, 0, -115],
  [8, 0.2, -170],

  // Location 02: The City (urban avenues, gentle curves, flyover approach)
  [18, 0.5, -230],
  [26, 1.0, -295],
  [22, 1.6, -360],
  [10, 2.5, -425],
  [0, 4.2, -485],

  // Location 03: The Bridge (elevated span over city lights below, then descent)
  [-4, 9.5, -550],
  [-4, 14.0, -625],
  [-4, 14.0, -700],
  [2, 9.0, -775],

  // Location 04: Memory Lane (quieter winding back road, subtle light rain)
  [14, 6.0, -845],
  [26, 6.2, -915],
  [22, 7.2, -985],
  [8, 8.5, -1055],

  // Location 05: The Forest Highway (tree-lined highway, mist & rain)
  [-10, 10.5, -1125],
  [-24, 13.0, -1200],
  [-18, 15.5, -1275],
  [-2, 18.0, -1350],

  // Location 06: The Mountain Road (winding climb, clearing weather)
  [18, 22.5, -1420],
  [34, 28.0, -1490],
  [24, 34.0, -1565],
  [2, 40.0, -1635],
  [-16, 46.0, -1705],

  // Location 07: Final Viewpoint (mountain overlook & open parking plaza)
  [-12, 51.0, -1775],
  [0, 54.5, -1835],
  [0, 55.0, -1885],
]

export const ROUTE_REGIONS: RouteRegion[] = [
  { id: 'start', name: 'The car is waiting', region: 'Quiet residential street', startDist: 0, endDist: 165 },
  { id: 'city', name: 'Leaving the city', region: 'Downtown & flyover', startDist: 165, endDist: 485 },
  { id: 'bridge', name: 'The bridge', region: 'Elevated crossing', startDist: 485, endDist: 780 },
  { id: 'memory_lane', name: 'Memory Lane', region: 'The quiet back roads', startDist: 780, endDist: 1065 },
  { id: 'forest', name: 'The quiet stretch', region: 'Forest highway', startDist: 1065, endDist: 1365 },
  { id: 'mountain', name: 'Roads we could take', region: 'The mountain pass', startDist: 1365, endDist: 1715 },
  { id: 'overlook', name: 'Somewhere under the same stars', region: 'The mountain overlook', startDist: 1715, endDist: 2200 },
]

export const SIDE_ROADS: SideRoadDef[] = [
  {
    id: 'harbor_detour',
    name: 'Harbor Overlook',
    subtitle: 'Optional side road · City edge',
    forkMainDist: 295,
    rejoinMainDist: 445,
    forkDirection: 'right',
    halfWidth: 3.2,
    midPoints: [
      [44, 1.1, -325],
      [58, 1.3, -365],
      [50, 1.8, -405],
      [30, 2.4, -430],
    ],
  },
  {
    id: 'star_clearing',
    name: 'Star-Viewing Clearing',
    subtitle: 'Optional side road · Mountain ridge',
    forkMainDist: 1545,
    rejoinMainDist: 1685,
    forkDirection: 'left',
    halfWidth: 3.2,
    midPoints: [
      [4, 34.5, -1580],
      [-22, 37.5, -1610],
      [-34, 41.0, -1645],
      [-26, 44.0, -1680],
    ],
  },
]
