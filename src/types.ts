export type TimelineEntry = {
  id: string
  title: string
  body: string
  date: string
}

export type StarPoint = {
  id: string
  x: number
  y: number
  label: string
}

export type Constellation = {
  id: string
  name: string
  note: string
  stars: StarPoint[]
}

export type GalleryItem = {
  id: string
  title: string
  caption: string
  date?: string
  mediaId?: string
  mediaType?: string
  fileName?: string
}

export type VoiceNote = {
  id: string
  title: string
  mediaId: string
  mediaType?: string
  fileName?: string
}

export type Reflection = {
  id: string
  title: string
  body: string
}

export type Possibility = {
  id: string
  title: string
  body: string
}

export type PlaylistItem = {
  id: string
  title: string
  artist: string
  url?: string
  mediaId?: string
  fileName?: string
  type: 'link' | 'audio'
}

export type JourneyData = {
  title: string
  subtitle: string
  timeline: TimelineEntry[]
  constellations: Constellation[]
  gallery: GalleryItem[]
  reflections: Reflection[]
  possibilities: Possibility[]
  playlistTitle: string
  playlistIntro: string
  playlist: PlaylistItem[]
  voiceNotes?: VoiceNote[]
  scenery?: 'mountain' | 'coastal' | 'open-highway'
  duration?: number
  letterTitle: string
  letter: string
  destinationPrompt: string
}

export type Draft = {
  id: string
  savedAt: string
  data: JourneyData
}

export type MediaRecord = {
  id: string
  name: string
  type: string
  blob: Blob
}
