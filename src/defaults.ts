import type { JourneyData } from './types'

export const initialJourney: JourneyData = {
  title: 'Somewhere under the same stars...',
  subtitle:
    'A quiet drive through what was, what is, and what might be. No destination is expected.',
  timeline: [
    {
      id: 'first-page',
      title: 'A page worth remembering',
      body: '',
      date: 'A moment, if it feels true',
    },
    {
      id: 'turning-point',
      title: 'Where the road changed',
      body: '',
      date: 'A turning point, in your own words',
    },
    {
      id: 'still-here',
      title: 'What I carry forward',
      body: '',
      date: 'Only what you choose to keep',
    },
  ],
  constellations: [
    {
      id: 'what-was',
      name: 'What was',
      note: 'Add only the moments you both recognize as real.',
      stars: [
        { id: 'was-1', x: 23, y: 30, label: '' },
        { id: 'was-2', x: 44, y: 49, label: '' },
        { id: 'was-3', x: 70, y: 27, label: '' },
      ],
    },
    {
      id: 'what-is',
      name: 'What is',
      note: 'A place to name the present without trying to fix it.',
      stars: [
        { id: 'is-1', x: 31, y: 63, label: '' },
        { id: 'is-2', x: 57, y: 32, label: '' },
        { id: 'is-3', x: 77, y: 62, label: '' },
      ],
    },
    {
      id: 'what-could-be',
      name: 'What could be',
      note: 'Possibility is not a promise. Leave room for uncertainty.',
      stars: [
        { id: 'could-1', x: 24, y: 48, label: '' },
        { id: 'could-2', x: 51, y: 26, label: '' },
        { id: 'could-3', x: 72, y: 52, label: '' },
      ],
    },
  ],
  gallery: [],
  reflections: [
    {
      id: 'accountability',
      title: 'What I understand now',
      body: '',
    },
    {
      id: 'impact',
      title: 'What I can own',
      body: '',
    },
    {
      id: 'space',
      title: 'What I will respect',
      body: '',
    },
  ],
  possibilities: [
    {
      id: 'honesty',
      title: 'Honesty, even when it is uncomfortable',
      body: 'Describe a possibility here; leave it open, not promised.',
    },
    {
      id: 'patience',
      title: 'Patience without pressure',
      body: 'A small, realistic way care could look—only if it is welcome.',
    },
    {
      id: 'separate-paths',
      title: 'A kind ending, if that is what is right',
      body: 'Make room for a choice that is not the one you hope for.',
    },
  ],
  playlistTitle: 'Songs for the long way around',
  playlistIntro:
    'Add a link or a local audio file. Nothing plays until you press play.',
  playlist: [],
  letterTitle: 'A letter, with no expectation attached',
  letter:
    'This space is yours to write in. Say what is true, take responsibility where it is yours, and leave the other person free to answer—or not.',
  destinationPrompt:
    'Thank you for taking this drive. You owe me no reply, no decision, and no explanation. Whatever you choose, I will respect it.',
}
