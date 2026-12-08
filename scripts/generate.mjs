import { witness } from '../src/rules.ts'
const seed = Number(process.argv[2] ?? 1)
if (!Number.isSafeInteger(seed) || seed < 1 || seed > 4294967295) throw Error('Seed must be a positive 32-bit integer')
let state = seed
const roll = limit => {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0
  return Math.floor(state / 4294967296 * limit)
}
const lanes = Array.from({ length: 8 }, () => Array.from({ length: 12 }, () => roll(4)))
const remaining = lanes.map(lane => [...lane])
const sequence = []
while (remaining.some(lane => lane.length)) {
  const heads = remaining.filter(lane => lane.length).map(lane => lane[0])
  const color = heads[roll(heads.length)]
  let capacity = 0
  for (const lane of remaining) {
    while (lane[0] === color && capacity < 8) {
      lane.shift()
      capacity++
    }
  }
  sequence.push([color, capacity])
}
const magnets = [...sequence]
for (let end = magnets.length - 1; end > 0; end--) {
  const pick = roll(end + 1)
  ;[magnets[end], magnets[pick]] = [magnets[pick], magnets[end]]
}
const level = { id: seed, lanes, magnets, witness: sequence }
witness(level)
console.log(JSON.stringify(level, null, 2))

