import type { Memory, Star } from '../defaults'

export type SkyTarget = {
  id: string
  name: string
  kind: string
  distance: string
  fact: string
  lookCloser: string
  memoryPrompt: string
  sourceLabel: string
  sourceUrl: string
}

export const SKY_TARGETS: SkyTarget[] = [
  {
    id: 'starlight',
    name: 'A message from the past',
    kind: 'How light travels',
    distance: 'Light-year: a distance, not a time',
    fact: 'Light has a finite speed. The farther away an object is, the farther back in time we see it.',
    lookCloser: 'A light-year is the distance light travels in one year: about 9.46 trillion kilometres. It is a unit of distance, not a measure of age.',
    memoryPrompt: 'Some moments reach us long after they happened.',
    sourceLabel: 'NASA — Imagine the Universe',
    sourceUrl: 'https://imagine.gsfc.nasa.gov/',
  },
  {
    id: 'pleiades',
    name: 'The Pleiades',
    kind: 'Open star cluster',
    distance: 'In the constellation Taurus',
    fact: 'The Pleiades are a nearby open cluster. Its stars formed from the same giant cloud of gas and dust.',
    lookCloser: 'The cluster is also called the Seven Sisters. Under a dark sky, several of its brightest stars can be seen without a telescope.',
    memoryPrompt: 'Little lights, gathered into one place.',
    sourceLabel: 'NASA — Universe',
    sourceUrl: 'https://science.nasa.gov/universe/',
  },
  {
    id: 'orion',
    name: 'The Orion Nebula',
    kind: 'Star-forming nebula',
    distance: 'Below Orion’s three-star belt',
    fact: 'The Orion Nebula is a vast cloud of gas and dust where new stars are forming.',
    lookCloser: 'Young stars inside the nebula energise nearby gas, making parts of the cloud glow. It is one of the best-known stellar nurseries in our sky.',
    memoryPrompt: 'Some beautiful things begin in the middle of change.',
    sourceLabel: 'NASA — Hubble',
    sourceUrl: 'https://science.nasa.gov/mission/hubble/',
  },
  {
    id: 'moon',
    name: 'The Moon',
    kind: 'Natural satellite',
    distance: 'Our nearest celestial neighbour',
    fact: 'The Moon’s craters preserve a record of impacts from the early Solar System.',
    lookCloser: 'Because the Moon has no thick atmosphere or flowing surface water, many impact marks remain visible for billions of years.',
    memoryPrompt: 'A quiet surface can hold a very long history.',
    sourceLabel: 'NASA — Moon',
    sourceUrl: 'https://science.nasa.gov/moon/',
  },
  {
    id: 'saturn',
    name: 'Saturn',
    kind: 'Gas giant planet',
    distance: 'Sixth planet from the Sun',
    fact: 'Saturn’s rings are made of countless pieces of ice and rocky material, ranging from tiny grains to much larger chunks.',
    lookCloser: 'The rings are broad but remarkably thin compared with their width. They are not a single solid disc.',
    memoryPrompt: 'A little distance can make room for something extraordinary.',
    sourceLabel: 'NASA — Saturn',
    sourceUrl: 'https://science.nasa.gov/saturn/',
  },
  {
    id: 'milky-way',
    name: 'The Milky Way',
    kind: 'Barred spiral galaxy',
    distance: 'Our home galaxy',
    fact: 'The Sun and its planets are part of the Milky Way, a barred spiral galaxy containing hundreds of billions of stars.',
    lookCloser: 'Our Solar System lies in a smaller spiral feature called the Orion Arm, well away from the galaxy’s centre.',
    memoryPrompt: 'We are part of something much larger than the road beneath us.',
    sourceLabel: 'NASA — Galaxies',
    sourceUrl: 'https://science.nasa.gov/universe/galaxies/',
  },
  {
    id: 'andromeda',
    name: 'The Andromeda Galaxy',
    kind: 'Spiral galaxy',
    distance: 'About 2.5 million light-years away',
    fact: 'Andromeda is the nearest large galaxy to the Milky Way and can be seen with the naked eye from a very dark location.',
    lookCloser: 'Its light began travelling toward us roughly 2.5 million years ago. The Milky Way and Andromeda are moving toward a future interaction over billions of years.',
    memoryPrompt: 'Even the farthest lights can still find their way to us.',
    sourceLabel: 'NASA — Andromeda',
    sourceUrl: 'https://science.nasa.gov/universe/galaxies/',
  },
]

export type MemoryNode = { id: string; title: string; message: string; kind: 'memory' | 'star' }

export function getMemoryNodes(memories: Memory[], stars: Star[]): MemoryNode[] {
  return [
    ...memories.map(item => ({ id: `memory:${item.id}`, title: item.title || 'A little memory', message: item.message, kind: 'memory' as const })),
    ...stars.map(item => ({ id: `star:${item.id}`, title: item.title || 'A little light', message: item.message, kind: 'star' as const })),
  ]
}
