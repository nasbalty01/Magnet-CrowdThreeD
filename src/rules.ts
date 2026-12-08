export interface Level {
  id: number
  lanes: number[][]
  magnets: number[][]
  witness: number[][]
  locks?: Partial<Record<number, number>>
  queue?: number[]
  cohort?: number
  mystery?: boolean
}

interface Docked {
  id: number
  left: number
}

export interface State {
  heads: number[]
  inventory: number[]
  slots: (Docked | null)[]
  collected: number
}

export interface Pull {
  lane: number
  person: number
  slot: number
  magnet: number
  left: number
}

export function start(level: Level): State {
  return { heads: level.lanes.map(() => 0), inventory: level.queue ? [...level.queue] : level.magnets.map((_, id) => id), slots: [null, null, null], collected: 0 }
}

export const rackSize = 6

export function rack(level: Level, state: State) {
  return level.queue ? state.inventory.slice(0, rackSize) : state.inventory
}

export function size(level: Level): number {
  return level.lanes.reduce((total, lane) => total + lane.length, 0)
}

export function outcome(level: Level, state: State): 'win' | 'stuck' | 'playing' {
  if (state.collected === size(level)) return 'win'
  return state.slots.every(Boolean) || !rack(level, state).some(id => !isLocked(level, state, id)) ? 'stuck' : 'playing'
}

export function isLocked(level: Level, state: State, id: number) {
  const key = level.locks?.[id]
  return key !== undefined && (state.inventory.includes(key) || state.slots.some(slot => slot?.id === key))
}

export function move(level: Level, previous: State, id: number) {
  if (outcome(level, previous) !== 'playing' || !rack(level, previous).includes(id) || isLocked(level, previous, id)) return
  const state: State = {
    heads: [...previous.heads],
    inventory: previous.inventory.filter(value => value !== id),
    slots: previous.slots.map(slot => slot && { ...slot }),
    collected: previous.collected,
  }
  const slot = state.slots.indexOf(null)
  state.slots[slot] = { id, left: level.magnets[id][1] }
  const pulls: Pull[] = []

  while (true) {
    let pulled = false
    for (let index = 0; index < state.slots.length; index++) {
      const magnet = state.slots[index]
      if (!magnet) continue
      const lane = level.lanes.findIndex((people, laneIndex) => people[state.heads[laneIndex]] === level.magnets[magnet.id][0])
      if (lane < 0) continue
      const person = state.heads[lane]++
      magnet.left--
      state.collected++
      pulls.push({ lane, person, slot: index, magnet: magnet.id, left: magnet.left })
      if (!magnet.left) state.slots[index] = null
      pulled = true
      break
    }
    if (!pulled) return { state, slot, pulls }
  }
}

export function validate(level: Level) {
  const counts = [0, 0, 0, 0]
  const capacity = [0, 0, 0, 0]
  if (level.queue && (level.queue.length !== level.magnets.length || new Set(level.queue).size !== level.queue.length || level.queue.some(id => !Number.isInteger(id) || !level.magnets[id]))) throw Error('Invalid magnet queue')
  if (!Number.isInteger(level.id) || level.id < 1 || !level.lanes.length || !size(level)) throw Error('Missing level or crowd')
  for (const lane of level.lanes) {
    for (const color of lane) {
      if (!Number.isInteger(color) || color < 0 || color >= counts.length) throw Error('Invalid crowd color')
      counts[color]++
    }
  }
  for (const [color, amount] of level.magnets) {
    if (!Number.isInteger(color) || color < 0 || color >= capacity.length || !Number.isInteger(amount) || amount < 1) throw Error('Invalid magnet')
    capacity[color] += amount
  }
  for (const [locked, prerequisite] of Object.entries(level.locks ?? {})) {
    const index = Number(locked)
    if (!Number.isInteger(index) || typeof prerequisite !== 'number' || !Number.isInteger(prerequisite) || index === prerequisite || !level.magnets[index] || !level.magnets[prerequisite]) throw Error('Invalid magnet lock')
  }
  if (counts.some((count, color) => capacity[color] !== count)) throw Error('Crowd and magnet capacities differ')
}

export function witness(level: Level): number[] {
  validate(level)
  let state = start(level)
  const sequence = level.witness.map(([color, cap]) => {
    const id = rack(level, state).find(index => !isLocked(level, state, index) && level.magnets[index][0] === color && level.magnets[index][1] === cap)
    const result = id === undefined ? undefined : move(level, state, id)
    if (!result || id === undefined) throw Error('Invalid witness in level ' + level.id)
    state = result.state
    return id
  })
  if (outcome(level, state) !== 'win' || state.inventory.length || state.slots.some(Boolean)) throw Error('Incomplete witness in level ' + level.id)
  return sequence
}

export function solve(level: Level, initial = start(level), budget = 12000) {
  const visited = new Set<string>()
  let exhausted = false
  function search(state: State): number[] | null {
    const result = outcome(level, state)
    if (result === 'win') return []
    if (result === 'stuck') return null
    const key = JSON.stringify([state.heads, state.inventory, state.slots])
    if (visited.has(key)) return null
    if (visited.size >= budget) {
      exhausted = true
      return null
    }
    visited.add(key)
    const choices = new Set<string>()
    const options = rack(level, state).filter(id => !isLocked(level, state, id)).map(id => ({ id, result: move(level, state, id)! }))
    options.sort((a, b) => b.result.pulls.length - a.result.pulls.length)
    for (const { id, result: next } of options) {
      const kind = level.locks || level.queue ? String(id) : level.magnets[id].join(':')
      if (choices.has(kind)) continue
      choices.add(kind)
      const path = search(next.state)
      if (path) return [id, ...path]
      if (exhausted) return null
    }
    return null
  }
  const path = search(initial)
  return { path, exhausted, visited: visited.size }
}


