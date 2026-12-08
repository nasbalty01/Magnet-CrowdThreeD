import { readFileSync, writeFileSync } from 'node:fs'
import { move, outcome, size, solve, start, witness } from '../src/rules.ts'
const levels = JSON.parse(readFileSync(new URL('../src/levels.json', import.meta.url), 'utf8'))
const results = levels.map((level, index) => {
  if (level.id !== index + 1) throw Error('Level identifiers must be sequential')
  const sequence = witness(level)
  const independent = solve(level)
  if (!independent.path || independent.exhausted) throw Error('Search could not verify level ' + level.id)
  let state = start(level)
  let chainTurns = 0
  for (const id of independent.path) {
    const next = move(level, state, id)
    if (new Set(next.pulls.map(pull => pull.magnet)).size > 1) chainTurns++
    state = next.state
  }
  if (outcome(level, state) !== 'win') throw Error('Search replay failed for ' + level.id)
  return { level: level.id, crowd: size(level), sequence: independent.path, chainTurns, witness: sequence, searched: independent.visited }
})
writeFileSync(new URL('../docs/verified-solutions.json', import.meta.url), JSON.stringify(results, null, 2) + '\n')
console.log(results.length + ' levels passed authored-witness replay and independent bounded search.')

