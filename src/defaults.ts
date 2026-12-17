export type Memory = { id: string; title: string; date: string; message: string; detail: string; media: string }
export type Star = { id: string; title: string; message: string }
export type Track = { id: string; title: string; artist: string; kind: 'Song' | 'Voice note' | 'Recording' | 'Ambient'; media: string }
export type Content = {
  opening: string; city: string; reflections: string; future: string; letter: string; signature: string
  memories: Memory[]; stars: Star[]; tracks: Track[]; background: string; overlook: string; rain: boolean
}

export const defaults: Content = {
  opening: 'Hey. I thought we could take the long way tonight.',
  city: 'The lights are getting smaller. We don\'t have to be anywhere just yet.',
  reflections: 'I understand now that listening isn\'t the same as waiting for my turn to speak.\n\nThere were times I could have been gentler, more patient, and more willing to sit with what I didn\'t understand. I\'m responsible for those moments. I can\'t change them, but I can pay attention to what they taught me and make different choices.',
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