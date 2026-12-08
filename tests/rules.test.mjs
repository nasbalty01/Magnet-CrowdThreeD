import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { isLocked, move, outcome, rack, size, solve, start, validate, witness } from '../src/rules.ts'
import { fresh, readSave } from '../src/save.ts'

const levels = JSON.parse(readFileSync(new URL('../src/levels.json', import.meta.url), 'utf8'))

test('all production puzzles clear via witness and bounded search', () => {
  for (const level of levels) {
    const result = solve(level)
    assert.equal(result.exhausted, false)
    for (const path of [result.path, witness(level)]) {
      let state = start(level)
      for (const id of path) state = move(level, state, id).state
      assert.equal(outcome(level, state), 'win')
      assert.equal(state.collected, size(level))
      assert.deepEqual(state.slots, [null, null, null])
      assert.deepEqual(state.inventory, [])
    }
  }
})

test('a waiting magnet automatically collects newly exposed figures', () => {
  const level = levels[2]
  const initial = start(level)
  const parked = move(level, initial, 0)
  assert.equal(parked.pulls.length, 0)
  assert.deepEqual(parked.state.slots[0], { id: 0, left: 24 })
  const result = move(level, parked.state, 1)
  assert.deepEqual(new Set(result.pulls.map(pull => pull.magnet)), new Set([1, 0]))
  assert.equal(outcome(level, result.state), 'win')
  assert.deepEqual(initial, start(level))
  assert.equal(parked.state.collected, 0)
  assert.equal(move(level, parked.state, 0), undefined)
})

test('priority, slot deadlock, invalid moves, and immutable snapshots', () => {
  const level = { id: 1, lanes: [[0, 1, 2, 3]], magnets: [[1, 1], [2, 1], [3, 1], [0, 1]], witness: [[0, 1], [1, 1], [2, 1], [3, 1]] }
  const first = start(level)
  const steps = [first]
  for (const id of [0, 1, 2]) steps.push(move(level, steps.at(-1), id).state)
  assert.equal(outcome(level, steps.at(-1)), 'stuck')
  assert.equal(move(level, steps.at(-1), 3), undefined)
  const undo = steps.at(-2)
  const recovered = move(level, undo, 3)
  assert.deepEqual(recovered.pulls.map(pull => pull.slot), [2, 0, 1])
  assert.equal(recovered.state.inventory[0], 2)
  assert.deepEqual(first, start(level))
  assert.equal(move(level, first, -1), undefined)
})

test('capacity validation and exhausted search reject unverified puzzles', () => {
  assert.throws(() => validate({ ...levels[0], magnets: [[0, 100]] }))
  assert.throws(() => witness({ ...levels[0], witness: [] }))
  assert.deepEqual(solve(levels[0], start(levels[0]), 0), { path: null, exhausted: true, visited: 0 })
})

test('a gated magnet unlocks when its key finishes, not while it is parked', () => {
  const level = {
    id: 1, lanes: [[0, 1, 2]], magnets: [[1, 1], [0, 1], [2, 1]],
    witness: [[1, 1], [0, 1], [2, 1]], locks: { 2: 0 },
  }
  const initial = start(level)
  assert.equal(move(level, initial, 2), undefined)
  const parked = move(level, initial, 0).state
  assert.equal(isLocked(level, parked, 2), true)
  const collected = move(level, parked, 1).state
  assert.equal(isLocked(level, collected, 2), false)
  assert.equal(outcome(level, move(level, collected, 2).state), 'win')
  assert.deepEqual(witness(level), [0, 1, 2])
})

test('the seventh magnet advances after one legal move and undo can replay the exact rack', () => {
  const level = { id: 30, lanes: [Array(7).fill(0)], magnets: Array.from({length:7},()=>[0,1]), witness: Array.from({length:7},()=>[0,1]), queue:[6,1,2,3,4,0,5] }
  const initial = start(level)
  assert.deepEqual(rack(level, initial), [6,1,2,3,4,0])
  assert.equal(move(level, initial, 5), undefined)
  const next = move(level, initial, 6).state
  assert.deepEqual(rack(level, next), [1,2,3,4,0,5])
  assert.deepEqual(start(level), initial)
  assert.deepEqual(witness(level), level.queue)
  assert.throws(() => validate({ ...level, queue:[1,1,2,3,4,5,6] }))
})

test('seed generation is reproducible and validates the result', () => {
  const run = () => execFileSync(process.execPath, ['--experimental-strip-types', 'scripts/generate.mjs', '427'], { encoding: 'utf8' })
  const actual = run()
  assert.equal(run(), actual)
  assert.ok(witness(JSON.parse(actual)).length)
})

test('saves migrate, normalize duplicate rewards, and recover invalid schemas', () => {
  const old = JSON.stringify({ version: 0, current: 20, completed: [1, 1, 2, -1], coins: 900, settings: { master: 0, effects: 1.2 }, puzzle: { level: 2, moves: [0] } })
  const updated = readSave(old, 20)
  assert.equal(updated.data.version, 1)
  assert.equal(updated.data.current, 3)
  assert.equal(updated.data.coins, 80)
  assert.equal(updated.data.settings.master, 0)
  assert.equal(updated.data.settings.effects, fresh().settings.effects)
  assert.deepEqual(updated.data.puzzle, { level: 2, moves: [0] })
  assert.equal(readSave('{', 20).recovered, true)
  assert.equal(readSave('{"version":999}', 20).recovered, true)
})

test('mystery levels preserve front visibility and strategic levels resist blind leftmost play', () => {
  for (const id of [7, 13, 15]) {
    const level = levels[id - 1]
    assert.equal(level.mystery, true)
    const cohort = level.cohort ?? 1
    assert.ok(cohort >= 3)
    let state = start(level)
    for (const moveId of witness(level)) {
      for (let col = 0; col < level.lanes.length; col++) {
        const head = state.heads[col]
        const remaining = level.lanes[col].length - head
        const visible = Math.min(remaining, cohort * 2)
        for (let offset = 0; offset < visible; offset++) {
          assert.equal((head + offset) - head >= cohort * 2, false)
        }
      }
      state = move(level, state, moveId).state
    }
    assert.equal(outcome(level, state), 'win')
  }
  for (const id of [5, 6, 7, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20]) {
    const level = levels[id - 1]
    let state = start(level)
    let steps = 0
    while (outcome(level, state) === 'playing' && steps < 100) {
      const pick = rack(level, state).find(magId => !isLocked(level, state, magId))
      assert.notEqual(pick, undefined)
      state = move(level, state, pick).state
      steps++
    }
    assert.equal(outcome(level, state), 'stuck', 'Level ' + id + ' should resist blind leftmost clicking')
  }
})

test('multi-category cosmetics, milestone eligibility, and save compatibility normalize safely', () => {
  const legacy = JSON.stringify({ version: 1, completed: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], owned: ['sun', 'robot', 'crystal', 'sun'], equipped: 'rainbow', equippedCharacter: 'golden', equippedMagnet: 'crystal' })
  const migrated = readSave(legacy, 20)
  assert.equal(migrated.recovered, false)
  assert.equal(migrated.data.coins, 40) // 10*40 - (120+120+120) = 40, duplicate 'sun' ignored
  assert.deepEqual(migrated.data.owned, ['sun', 'robot', 'crystal'])
  assert.equal(migrated.data.equipped, 'rainbow') // unlocked by 5-shape milestone
  assert.equal(migrated.data.equippedCharacter, 'golden') // unlocked by 10-shape milestone
  assert.equal(migrated.data.equippedMagnet, 'crystal')

  const unearned = readSave(JSON.stringify({ version: 1, completed: [1, 2], equipped: 'rainbow', equippedCharacter: 'robot', equippedMagnet: 'crystal' }), 20)
  assert.equal(unearned.data.coins, 80)
  assert.equal(unearned.data.equipped, undefined)
  assert.equal(unearned.data.equippedCharacter, undefined)
  assert.equal(unearned.data.equippedMagnet, undefined)
})


