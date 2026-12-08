import raw from './levels.json'
import type { Level } from './rules.ts'

export const levels: Level[] = raw
export const names = [
  'First Attraction', 'Color Bloom', 'Magnetic Chain', 'Smart Choice', 'Mega Heart',
  'Butterfly Wings', 'Garden Mystery', 'Ocean Arrival', 'Locked Treasure', 'Ocean Mega Wave',
  'Coral Colors', 'Twin Attraction', 'Hidden Friends', 'Dolphin Delight', 'Cloud Discovery',
  'Rainbow Path', 'Magnetic Maze', 'Crown Collection', 'Ultimate Chain', 'Grand Butterfly',
]

export const colors = [
  { name: 'Rose', hex: '#f52c58', symbol: '●' },
  { name: 'Sky', hex: '#148af2', symbol: '◆' },
  { name: 'Gold', hex: '#ffb410', symbol: '★' },
  { name: 'Violet', hex: '#9450f4', symbol: '▲' },
]

export const districtOf = (id: number) => id > 14 ? 2 : id > 7 ? 1 : 0

