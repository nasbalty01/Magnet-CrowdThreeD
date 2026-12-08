import { readFileSync, writeFileSync } from 'node:fs'
import { move, size, solve, start } from '../src/rules.ts'

const levels = JSON.parse(readFileSync('src/levels.json', 'utf8'))
const roles = [
  'Two-tone heart and two clear selections',
  'Split capacities and a safe undo example',
  'A waiting magnet wakes when Rose opens the lane',
  'Gold enters a three-color puzzle',
  'Short flower courtyard with similar capacities',
  'Sort several same-color magnet sizes',
  'Asymmetric clover with a longer reserve',
  'Manage queue order across three colors',
  'Introduce a locked magnet and its key',
  'Four-color star court',
  'Roomier four-color recovery puzzle',
  'Combine a lock and deeper lanes',
  'Compact rush through the flower court',
  'Spread lanes through the star court',
  'Longer floral arch with a broad tray',
  'Twilight puzzle for capacity planning',
  'A final lock in a packed peony court',
  'Late garden maze with more inventory choices',
  'Long color sequence in the sunset court',
  '216-figure winged finale with mega magnets',
]
const audit = levels.map(level => {
  const base = start(level)
  const openings = base.inventory.map(id => move(level, base, id)).filter(Boolean)
  const results = openings.map(opening => solve(level, opening.state, 10000))
  return {
    id: level.id, figures: size(level), magnets: level.magnets.length,
    role: roles[level.id - 1], legalOpeningChoices: openings.length,
    immediatePulls: openings.filter(option => option.pulls.length).length,
    openingsWithProvenSolution: results.filter(result => result.path).length,
    openingsProvenUnsolvable: results.filter(result => !result.path && !result.exhausted).length,
    openingsUnresolvedAtBudget: results.filter(result => result.exhausted).length,
  }
})
writeFileSync(process.env.MAGNET_AUDIT ?? 'docs/v030/level-audit.json', JSON.stringify(audit, null, 2) + '\n')
console.log(audit.length + ' levels audited. Opening analysis uses up to 10,000 search states per move.')


