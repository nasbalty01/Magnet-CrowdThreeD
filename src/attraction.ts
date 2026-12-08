import type { Pull } from './rules.ts'

export const liftTime = 170
export const glideTime = 320
export const dockingTime = liftTime + glideTime
export const departureTime = 320

export function attraction(pulls: readonly Pull[]) {
  const duration = pulls.length >= 65 ? 1000 : 820
  const spacing = Math.min(92, (pulls.length >= 65 ? 745 : 520) / Math.max(1, pulls.length - 1))
  let handoff = 0
  const events = pulls.map((pull, index) => {
    if (index && pull.magnet !== pulls[index - 1].magnet) handoff = Math.min(210, handoff + 58)
    const start = dockingTime + 105 + index * spacing + handoff
    return { pull, start, arrive: start + duration }
  })
  return { duration, events, end: (events.at(-1)?.arrive ?? dockingTime) + (events.length ? departureTime : 120) }
}

