export interface Settings {
  master: number
  music: number
  effects: number
  motion: boolean
  symbols: boolean
  quality: 'auto' | 'low' | 'high'
  haptics: boolean
}

export interface Save {
  version: 1
  current: number
  completed: number[]
  coins: number
  settings: Settings
  puzzle?: { level: number; moves: number[] }
  daily?: string[]
  owned?: string[]
  equipped?: string
}

export const SAVE_KEY = 'magnet-crowd-save'
export const cosmetics = [
  { id: 'sun', name: 'Sunbeam', color: '#ffbe46', cost: 120 },
  { id: 'mint', name: 'Sea Glass', color: '#2cddc2', cost: 160 },
  { id: 'berry', name: 'Berry Pop', color: '#f37cb5', cost: 200 },
]
export const defaults: Settings = { master: .75, music: .25, effects: .7, motion: false, symbols: true, quality: 'auto', haptics: false }

export function fresh(): Save {
  return { version: 1, current: 1, completed: [], coins: 0, settings: { ...defaults } }
}

export function readSave(raw: string | null, levelCount: number): { data: Save; recovered: boolean } {
  if (raw === null) return { data: fresh(), recovered: false }
  try {
    const saved = JSON.parse(raw)
    if (!saved || typeof saved !== 'object' || ![0, 1].includes(saved.version)) throw Error('Unknown save')
    const completed: number[] = Array.isArray(saved.completed) ? [...new Set<number>(saved.completed.filter((id: unknown) => typeof id === 'number' && Number.isInteger(id) && id >= 1 && id <= levelCount))] : []
    let frontier = 1
    while (frontier < levelCount && completed.includes(frontier)) frontier++
    const settings = { ...defaults }
    for (const key of ['master', 'music', 'effects'] as const) {
      const value = saved.settings?.[key]
      if (typeof value === 'number' && value >= 0 && value <= 1) settings[key] = value
    }
    for (const key of ['motion', 'symbols', 'haptics'] as const) {
      const value = saved.settings?.[key]
      if (typeof value === 'boolean') settings[key] = value
    }
    if (['auto', 'low', 'high'].includes(saved.settings?.quality)) settings.quality = saved.settings.quality
    const puzzle = saved.puzzle
    const daily: string[] = Array.isArray(saved.daily) ? [...new Set<string>(saved.daily.filter((date: unknown) =>
      typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)),
    ))] : []
    let coins = completed.length * 40 + daily.length * 30
    const owned = cosmetics.filter(item => {
      if (!Array.isArray(saved.owned) || !saved.owned.includes(item.id) || item.cost > coins) return false
      coins -= item.cost
      return true
    }).map(item => item.id)
    const equipped = owned.includes(saved.equipped) ? saved.equipped : undefined
    const data: Save = { version: 1, current: frontier, completed, coins, settings, daily, owned, equipped }
    if (puzzle && Number.isInteger(puzzle.level) && puzzle.level >= 1 && puzzle.level <= frontier && Array.isArray(puzzle.moves) && puzzle.moves.length <= 256 && puzzle.moves.every(Number.isInteger)) data.puzzle = puzzle
    return { data, recovered: false }
  } catch {
    return { data: fresh(), recovered: true }
  }
}

