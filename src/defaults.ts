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
  city: 'Do you remember how the smallest things became stories? A conversation that ran late, a joke that made no sense to anyone else, a familiar street, a song we did not want to turn off. I still keep those ordinary moments close. They mattered because they were ours.',
  special: '', admiration: '',
  reflections: 'Some moments stay with us because they were beautiful. Others stay because they leave us thinking. I have replayed conversations, remembered little details, and wished I had understood more in the moment. I cannot go back, but I can be honest about what I learned.',
  accountability: 'I have thought about the moments when I could have handled things better. There were times I should have listened more carefully, been more patient, or asked what you needed instead of assuming I knew. I am sorry for the ways my actions may have hurt you. Good intentions do not erase that. I cannot rewrite those moments, and I do not expect this to fix anything. I can only take responsibility, learn from it, and let that learning show in how I treat people.',
  future: 'If we ever want to take another road together, I\'d like to go slowly. To ask instead of assume. To make room for disagreement without making each other smaller.\n\nAnd if things do change, I want that to show in what I do, not just in what I say.',
  letter: 'There is something I wanted to say without hiding it inside a hundred words: I still want you. I miss the little things — the conversations that wandered past midnight, the silly moments that became ours, and the feeling of having you somewhere in my day.\n\nI don\'t know exactly what the road looks like from here. I am not asking you to promise me anything or to have an answer ready. I just wanted you to know that you matter to me, that what we shared was real to me, and that I would still choose a little more time with you if you wanted that too.\n\nI made this place because sometimes feelings are easier to show than to explain. So take your time here. Look around. And if you ever look up at the night sky, I hope one tiny part of this reminds you that someone is thinking of you with a lot of warmth.',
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
