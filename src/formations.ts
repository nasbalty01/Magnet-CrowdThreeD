import type { Level } from './rules.ts'

export const silhouettes = ['♥', '✿', '∞', '✧', '♥', '✶', '☘', '◀', '✦', '≈', '✿', '∞', '❃', '◀', '☁', '⌒', '✧', '♛', '✶', '🦋']
const heartBack = [1, 0, 0, 1, 2, 1, 0, 0, 1]
const profiles = [
  [0,0], [1.05,1.32], [1.25,.75], [.35,1.7], [1.55,1.04], [.40,.51], [.96,1.17],
  [.55,1.65], [.29,.81], [.68,.87], [.91,1.35], [.11,.71], [1.1,1.2], [.4,1.82],
  [.49,.97], [.36,1.28], [.91,.48], [.54,.58], [.93,.91], [.29,.64],
]

const bloomRows = [
  '....RRR....', '...RRRRR...', '.RRRBBBRRR.',
  'RRRBBBBBRRR', '.RRBBBBBRR.', '..RRBBBRR..',
  '..RRR.RRR..', '....RBB....', '....BBB....', '...BBBB....',
]
const bloomPoints = ['R', 'B'].map(color => bloomRows.flatMap((row, z) =>
  Array.from(row).flatMap((mark, x) => mark === color ? [{ x: (x - 5) * .50, z: z * .46 - 2.11, scale: .82 }] : []))
  .sort((a, b) => b.z - a.z || a.x - b.x))
const bloomLanes = [
  [...bloomPoints[0].filter((_, i) => i % 7 < 3)],
  [...bloomPoints[1].slice(0, 10).filter((_, i) => i % 2 === 0), ...bloomPoints[0].filter((_, i) => i % 7 === 3), ...bloomPoints[1].slice(10, 15)],
  [...bloomPoints[1].slice(0, 10).filter((_, i) => i % 2 === 1), ...bloomPoints[0].filter((_, i) => i % 7 === 4 || i % 7 === 6)],
  [...bloomPoints[0].filter((_, i) => i % 7 === 5), ...bloomPoints[1].slice(15)],
]

export function formationPoint(level: Level, lane: number, depth: number) {
  const column = lane - (level.lanes.length - 1) / 2
  if (level.id === 1) {
    const row = heartBack[lane] + level.lanes[lane].length - 1 - depth
    return { x: column * .67, z: row * .62 - 2.55, scale: .94 }
  }
  if (level.id === 2) return bloomLanes[lane][depth]
  const cohort = level.cohort ?? 1
  const rows = Math.max(...level.lanes.map(people => people.length)) / cohort
  const row = Math.floor(depth/cohort)
  const member = depth % cohort
  const width = Math.max(1,(level.lanes.length - 1)/2)
  const edge = Math.abs(column) / width
  const phase = row / Math.max(1,rows-1)
  const [arch, lobes] = profiles[level.id - 1] ?? [.5,1]
  const wing = [6,20].includes(level.id)
  const crown = level.id === 18
  const fish = [8,14].includes(level.id)
  const front = wing ? 1.74 - edge*.18 : 1.81 - edge*arch + Math.sin(column*lobes)*.14
  const back = crown ? -2.26 + Math.cos(column*2.4)*.53 : -2.58 + edge*arch*.58 + Math.cos(column*lobes)*.34
  const spread = wing ? .73 + .34 * Math.abs(Math.sin((phase-.48)*Math.PI*1.65)) : fish ? .94 + Math.sin(phase*Math.PI)*.14 : 1
  const group = cohort < 4 ? cohort : 3
  const backRow = member >= group
  const count = backRow ? cohort - group : group
  const offset = ((backRow ? member-group : member) - (count-1)/2) * Math.min(.42,(5.45/Math.max(1,level.lanes.length-1))*.37)
  const scale = Math.min(.80, Math.max(.36, (5.5/level.lanes.length+.3)*.61), Math.max(.37,4.4/rows))
  return { x: column * (5.45/Math.max(1,level.lanes.length-1)) * spread + offset, z: front+(back-front)*phase-(backRow?.31:0), scale }
}


