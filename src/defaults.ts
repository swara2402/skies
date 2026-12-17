export type Memory = { id: string; title: string; date: string; message: string; detail: string; media: string }
export type Star = { id: string; title: string; message: string }
export type Track = { id: string; title: string; artist: string; kind: 'Song' | 'Voice note' | 'Recording' | 'Ambient'; media: string }
export type ConstellationLink = { from: string; to: string }
export type Content = {
  constellationName: string; constellationLinks: ConstellationLink[]; discoveredObjects: string[]
  opening: string; city: string; reflections: string; accountability: string; future: string; letter: string; signature: string
  memories: Memory[]; stars: Star[]; tracks: Track[]; background: string; overlook: string; rain: boolean
}

export const defaults: Content = {
  constellationName: 'A Little Universe of Us', constellationLinks: [], discoveredObjects: [],
  opening: 'Hey. I thought we could take the long way tonight.',
  city: 'Do you remember how the smallest things became stories? A conversation that ran late, a joke that made no sense to anyone else, a familiar street, a song we did not want to turn off. I still keep those ordinary moments close. They mattered because they were ours.',
  reflections: 'Some moments stay with us because they were beautiful. Others stay because they leave us thinking. I have replayed conversations, remembered little details, and wished I had understood more in the moment. I cannot go back, but I can be honest about what I learned.',
  accountability: 'I have thought about the moments when I could have handled things better. There were times I should have listened more carefully, been more patient, or asked what you needed instead of assuming I knew. I am sorry for the ways my actions may have hurt you. Good intentions do not erase that. I cannot rewrite those moments, and I do not expect this to fix anything. I can only take responsibility, learn from it, and let that learning show in how I treat people.',
  future: 'If we ever want to take another road together, I\'d like to go slowly. To ask instead of assume. To make room for disagreement without making each other smaller.\n\nAnd if things do change, I want that to show in what I do, not just in what I say.',
  letter: 'I don\'t know what the road looks like from here. I only know that some of my favorite moments were the small ones: a song left playing, a joke that stayed funny all night, the quiet of not needing to say anything at all.\n\nI wanted to leave that here, somewhere quiet. There isn\'t anything you need to say back. I\'m grateful we shared the same stretch of road.\n\nWherever tonight finds you, I hope there\'s something good outside your window.',
  signature: 'Under the same stars',
  memories: [
    { id: 'm1', title: 'The song we left on', date: '', message: 'The drive was over, but neither of us wanted to turn off the song.', detail: 'I still think about the way an ordinary night can become a place you remember.', media: '' },
    { id: 'm2', title: 'The late-night detour', date: '', message: 'We took the wrong turn and decided it was the right one after all.', detail: '', media: '' },
    { id: 'm3', title: 'An ordinary Tuesday', date: '', message: 'Nothing particularly happened. That\'s what made it so easy to love.', detail: '', media: '' },
  ],
  stars: [
    { id: 's1', title: 'What I remember', message: 'The way conversation always found another road.' },
    { id: 's2', title: 'Little things about you', message: 'You noticed the details most people walked past.' },
    { id: 's3', title: 'Moments I keep close', message: 'The comfortable silences. I never felt like I had to fill them.' },
    { id: 's4', title: 'Things I appreciate', message: 'How often your kindness was quiet and unannounced.' },
  ],
  tracks: [], background: '', overlook: '', rain: false,
}

export const scenes = [
  { name: 'The car is waiting', region: 'A quiet city street', until: 0 },
  { name: 'Leaving the city', region: 'The city edge', until: 15 },
  { name: 'The little things', region: 'The back roads', until: 34 },
  { name: 'Things I remember', region: 'Beyond the city lights', until: 53 },
  { name: 'The quiet stretch', region: 'The open highway', until: 77 },
  { name: 'Roads we could take', region: 'The mountain pass', until: 98 },
  { name: 'The viewpoint', region: 'Pulling off the road', until: 111 },
  { name: 'Somewhere under the same stars', region: 'The mountain overlook', until: Infinity },
]
export const PARK = 98
export const FINISH = 111
export function sceneAt(time: number) { return scenes.findIndex((scene, index) => index > 0 && time < scene.until) }