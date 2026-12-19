export type Memory = { id: string; title: string; date: string; message: string; detail: string; media: string }
export type Star = { id: string; title: string; message: string }
export type Track = { id: string; title: string; artist: string; kind: 'Song' | 'Voice note' | 'Recording' | 'Ambient'; media: string }
export type ConstellationLink = { from: string; to: string }
export type Content = {
  constellationName: string; constellationLinks: ConstellationLink[]; discoveredObjects: string[]
  opening: string; city: string; special: string; admiration: string; reflections: string; accountability: string; future: string; letter: string; signature: string
  memories: Memory[]; stars: Star[]; tracks: Track[]; background: string; overlook: string; rain: boolean
}

export const defaults: Content = {
  constellationName: 'A Little Universe of Us', constellationLinks: [], discoveredObjects: [],
  opening: 'Every story has a first page. Turn these pages slowly and revisit where it all began.',
  city: '',
  special: '', admiration: '',
  reflections: '',
  accountability: '',
  future: '',
  letter: '',
  signature: 'Under the same stars',
  memories: [],
  stars: [],
  tracks: [], background: '', overlook: '', rain: false,
}

export const scenes = [
  { name: 'The car is waiting', region: 'A quiet city street', until: 0 },
  { name: 'The City Edge', region: 'City streets', until: 15 },
  { name: 'The Bridge', region: 'Elevated crossing', until: 34 },
  { name: 'The Quiet Road', region: 'Winding back road', until: 53 },
  { name: 'The Forest Road', region: 'Tree-lined highway', until: 77 },
  { name: 'The Mountain Climb', region: 'Mountain pass', until: 98 },
  { name: 'The Final Viewpoint', region: 'Mountain overlook', until: 111 },
  { name: 'The Final Viewpoint', region: 'Mountain overlook', until: Infinity },
]
export const PARK = 98
export const FINISH = 111
export function sceneAt(time: number) { return scenes.findIndex((scene, index) => index > 0 && time < scene.until) }
