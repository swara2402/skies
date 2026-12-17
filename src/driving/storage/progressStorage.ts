export interface JourneyProgress {
  started: boolean
  mainDist: number
  pos: [number, number, number] | null
  heading: number
  completedMilestones: string[]
  unlockedMilestones: string[]
  visitedSideRoads: string[]
  volume: number
  muted: boolean
  staticDrive: boolean
}

const PROGRESS_KEY = 'skies.night-drive.progress.v1'

export const defaultProgress: JourneyProgress = {
  started: false,
  mainDist: 0,
  pos: null,
  heading: 0,
  completedMilestones: [],
  unlockedMilestones: [],
  visitedSideRoads: [],
  volume: 0.7,
  muted: false,
  staticDrive: false,
}

export function loadProgress(): JourneyProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY)
    if (!raw) return defaultProgress
    const parsed = JSON.parse(raw) as Partial<JourneyProgress>
    return {
      started: Boolean(parsed.started),
      mainDist: typeof parsed.mainDist === 'number' && Number.isFinite(parsed.mainDist) ? parsed.mainDist : 0,
      pos:
        Array.isArray(parsed.pos) &&
        parsed.pos.length === 3 &&
        parsed.pos.every(n => typeof n === 'number' && Number.isFinite(n))
          ? (parsed.pos as [number, number, number])
          : null,
      heading: typeof parsed.heading === 'number' && Number.isFinite(parsed.heading) ? parsed.heading : 0,
      completedMilestones: Array.isArray(parsed.completedMilestones)
        ? parsed.completedMilestones.filter((x): x is string => typeof x === 'string')
        : [],
      unlockedMilestones: Array.isArray(parsed.unlockedMilestones)
        ? parsed.unlockedMilestones.filter((x): x is string => typeof x === 'string')
        : [],
      visitedSideRoads: Array.isArray(parsed.visitedSideRoads)
        ? parsed.visitedSideRoads.filter((x): x is string => typeof x === 'string')
        : [],
      volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : 0.7,
      muted: Boolean(parsed.muted),
      staticDrive: Boolean(parsed.staticDrive),
    }
  } catch {
    return defaultProgress
  }
}

export function saveProgress(progress: JourneyProgress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
  } catch {
    // Ignore storage quota errors
  }
}

export function clearProgress() {
  try {
    localStorage.removeItem(PROGRESS_KEY)
  } catch {
    // Ignore
  }
}
