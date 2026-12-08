export interface Settings {
  master: number
  music: number
  effects: number
  motion: boolean
  symbols: boolean
  quality: 'auto' | 'low' | 'high'
  haptics: boolean
}

export type CosmeticCategory = 'effect' | 'character' | 'magnet'

export interface CosmeticItem {
  id: string
  category: CosmeticCategory
  name: string
  color: string
  cost: number
  desc: string
  milestone?: number
  free?: boolean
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
  equippedCharacter?: string
  equippedMagnet?: string
}

export const SAVE_KEY = 'magnet-crowd-save'

export const collectionMilestones = [
  { count: 3, title: 'Bronze Collector', rewardName: 'Bronze Collector Badge', rewardId: '' },
  { count: 5, title: 'Silver Collector', rewardName: 'Rainbow Trail Effect', rewardId: 'rainbow' },
  { count: 10, title: 'Gold Collector', rewardName: 'Golden Toy Character', rewardId: 'golden' },
  { count: 15, title: 'Master Collector', rewardName: 'Golden Stars Effect', rewardId: 'stars' },
  { count: 20, title: 'Grand Collector', rewardName: 'Grand Collector Crown', rewardId: '' },
] as const

export const cosmetics: CosmeticItem[] = [
  { id: 'sun', category: 'effect', name: 'Sunbeam', color: '#ffbe46', cost: 120, desc: 'Solar gold trails & radiant arrival flares' },
  { id: 'mint', category: 'effect', name: 'Sea Glass', color: '#2cddc2', cost: 160, desc: 'Aqua-mint sparkles & lagoon burst rings' },
  { id: 'berry', category: 'effect', name: 'Berry Pop', color: '#f37cb5', cost: 200, desc: 'Vibrant magenta confetti & rose-gold pulses' },
]

export const allCosmetics: CosmeticItem[] = [
  { id: 'classic-fx', category: 'effect', name: 'Classic Spark', color: '#ffef9b', cost: 0, free: true, desc: 'Warm golden magnetic trail' },
  ...cosmetics,
  { id: 'rainbow', category: 'effect', name: 'Rainbow Trail', color: '#ff6ba9', cost: 0, milestone: 5, desc: 'Multi-color prism ribbon & rainbow bursts' },
  { id: 'stars', category: 'effect', name: 'Golden Stars', color: '#ffd954', cost: 0, milestone: 15, desc: 'Twin-tone starlight bursts on every pull' },
  { id: 'classic', category: 'character', name: 'Classic', color: '#f52c58', cost: 0, free: true, desc: 'Original glossy garden toy figures' },
  { id: 'robot', category: 'character', name: 'Robot', color: '#3aa8f5', cost: 120, desc: 'Metallic visor & glowing antenna crest' },
  { id: 'panda', category: 'character', name: 'Panda', color: '#455166', cost: 160, desc: 'Cute panda ears & cream chest badge' },
  { id: 'astronaut', category: 'character', name: 'Astronaut', color: '#8f6bf5', cost: 240, desc: 'Glossy space helmet dome & silver collar' },
  { id: 'golden', category: 'character', name: 'Golden Toy', color: '#ffbe33', cost: 0, milestone: 10, desc: 'Royal gold crown & pearlescent finish' },
  { id: 'classic-mag', category: 'magnet', name: 'Classic Enamel', color: '#f52c58', cost: 0, free: true, desc: 'Glazed enamel body with polished chrome tips' },
  { id: 'crystal', category: 'magnet', name: 'Crystal', color: '#5be2ff', cost: 120, desc: 'Faceted icy-crystal gloss & diamond tips' },
  { id: 'gold-trim', category: 'magnet', name: 'Golden Trim', color: '#ffbd3d', cost: 160, desc: '24k metallic gold tips & royal gold plaque' },
  { id: 'neon', category: 'magnet', name: 'Neon', color: '#b462ff', cost: 200, desc: 'Glowing neon rim with obsidian matte tips' },
  { id: 'candy', category: 'magnet', name: 'Candy Gloss', color: '#ff70a6', cost: 240, desc: 'Sugar-glaze lacquer & marshmallow pearl tips' },
]

export const paidCosmetics = allCosmetics.filter(item => item.cost > 0)

export function isCosmeticUnlocked(save: Save, item: CosmeticItem): boolean {
  if (item.free) return true
  if (item.milestone !== undefined) return save.completed.length >= item.milestone
  return Boolean(save.owned?.includes(item.id))
}

export function equippedFor(save: Save, category: CosmeticCategory): string {
  if (category === 'character') return save.equippedCharacter ?? 'classic'
  if (category === 'magnet') return save.equippedMagnet ?? 'classic-mag'
  return save.equipped ?? 'classic-fx'
}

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
    const owned = paidCosmetics.filter(item => {
      if (!Array.isArray(saved.owned) || !saved.owned.includes(item.id) || item.cost > coins) return false
      coins -= item.cost
      return true
    }).map(item => item.id)
    const canEquip = (id: unknown, cat: CosmeticCategory) => {
      if (typeof id !== 'string') return false
      const item = allCosmetics.find(c => c.id === id && c.category === cat)
      if (!item || item.free) return false
      return item.milestone !== undefined ? completed.length >= item.milestone : owned.includes(item.id)
    }
    const equipped = canEquip(saved.equipped, 'effect') ? saved.equipped : undefined
    const equippedCharacter = canEquip(saved.equippedCharacter, 'character') ? saved.equippedCharacter : undefined
    const equippedMagnet = canEquip(saved.equippedMagnet, 'magnet') ? saved.equippedMagnet : undefined
    const data: Save = { version: 1, current: frontier, completed, coins, settings, daily, owned, equipped, equippedCharacter, equippedMagnet }
    if (puzzle && Number.isInteger(puzzle.level) && puzzle.level >= 1 && puzzle.level <= frontier && Array.isArray(puzzle.moves) && puzzle.moves.length <= 256 && puzzle.moves.every(Number.isInteger)) data.puzzle = puzzle
    return { data, recovered: false }
  } catch {
    return { data: fresh(), recovered: true }
  }
}
