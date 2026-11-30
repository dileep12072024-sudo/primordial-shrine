import assert from 'node:assert/strict'
import test from 'node:test'
import { sceneProgress } from '../src/timeline.ts'

test('absolute scroll positions freeze and retrace exactly', () => {
  const positions = [0, .125, .9, .9, .125, 0]
  assert.deepEqual(positions.map(x => sceneProgress(x, false)), positions)
})
test('bounds, invalid inputs and reduced motion', () => {
  assert.deepEqual([-1, 2, NaN, Infinity].map(x => sceneProgress(x, false)), [0, 1, 0, 0])
  assert.equal(sceneProgress(.9, true), 0)
})
