import test from 'node:test'
import assert from 'node:assert/strict'
import { algorithms, buildAlgorithmSteps } from '../src/dsa.js'

const input = {
  values: [8, 3, 5, 1],
  target: 5,
  sequenceA: 'ABCBDAB',
  sequenceB: 'BDCABA',
}

test('every catalog algorithm builds a non-empty trace', () => {
  for (const algorithm of algorithms) {
    const steps = buildAlgorithmSteps(algorithm.id, input)
    assert.ok(steps.length > 0, `${algorithm.id} should produce steps`)
    assert.ok(steps.every(step => step.title && step.description), `${algorithm.id} steps should be readable`)
  }
})

test('sorting traces finish with the input in ascending order', () => {
  for (const id of ['bubble', 'insertion', 'selection', 'merge', 'quick', 'heap']) {
    const steps = buildAlgorithmSteps(id, input)
    assert.deepEqual(steps.at(-1).values, [1, 3, 5, 8], `${id} should sort correctly`)
  }
})

test('search traces distinguish found and missing targets', () => {
  assert.ok(buildAlgorithmSteps('linear', input).some(step => step.title === 'Target found'))
  assert.ok(buildAlgorithmSteps('binary', { ...input, target: 99 }).some(step => step.title === 'Target not found'))
})

test('graph and dynamic-programming traces expose expected results', () => {
  assert.equal(buildAlgorithmSteps('bfs', input)[0].distances, null)
  const dijkstra = buildAlgorithmSteps('dijkstra', input)
  assert.match(dijkstra.at(-1).state, /D: 8/)
  assert.match(dijkstra.at(-1).state, /F: 13/)
  assert.match(buildAlgorithmSteps('fibonacci', { ...input, target: 7 }).at(-1).description, /13/)
  assert.match(buildAlgorithmSteps('knapsack', { ...input, target: 6 }).at(-1).description, /10/)
  assert.match(buildAlgorithmSteps('lcs', input).at(-1).description, /length is 4/)
  assert.match(buildAlgorithmSteps('lcs', { sequenceA: '', sequenceB: 'ABC' }).at(-1).description, /length is 0/)
})

test('tree, stack, queue, and linked-list traces reach their final states', () => {
  assert.equal(buildAlgorithmSteps('inorder', input).at(-1).state, 'order: 1 → 2 → 3 → 4 → 5 → 6 → 7')
  const stack = buildAlgorithmSteps('stack', input).filter(step => step.title === 'Pop from stack')
  const queue = buildAlgorithmSteps('queue', input).filter(step => step.title === 'Dequeue from front')
  assert.match(stack[0].description, /1 is removed/)
  assert.match(stack[0].state, /bottom → .* ← top/)
  assert.match(queue[0].description, /8 is removed/)
  assert.equal(buildAlgorithmSteps('reverse-list', input).at(-1).state, '1 → 5 → 3 → 8')
})

test('input limits and invalid numeric parameters are reported', () => {
  assert.throws(() => buildAlgorithmSteps('bubble', { values: '' }), /comma-separated numbers/)
  assert.throws(() => buildAlgorithmSteps('bubble', { values: Array(13).fill(1) }), /12 values or fewer/)
  assert.throws(() => buildAlgorithmSteps('fibonacci', { target: 21 }), /integer n from 0 to 20/)
  assert.throws(() => buildAlgorithmSteps('knapsack', { target: 1.5 }), /integer capacity from 0 to 12/)
})
