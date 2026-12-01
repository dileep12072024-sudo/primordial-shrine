import assert from 'node:assert/strict'
import test from 'node:test'
import { framing, opticalCenterZ, projectedVertex } from '../src/review/relief.ts'

test('reference camera reproduces source proportions at all modeled depths', () => {
  for (const [u, v] of [[.51,.15],[.53,.63],[.2,.28],[.04,.91]]) {
    const point = projectedVertex(u,v)
    const scale = opticalCenterZ / (opticalCenterZ - point.z)
    assert.ok(Math.abs(point.x * scale - (2*u-1)) < 1e-12)
    assert.ok(Math.abs(point.y * scale - (2*v-1)) < 1e-12)
  }
})

test('sign, shirt and backdrop occupy different depths and retrace the same framing', () => {
  assert.ok(projectedVertex(.508,.153).z > projectedVertex(.58,.41).z)
  assert.ok(projectedVertex(.58,.41).z > projectedVertex(.02,.97).z)
  const positions=[0,.5,1].map(framing)
  assert.ok(positions[0].height < positions[2].height)
  assert.ok(positions[1].lateral > positions[0].lateral)
  assert.deepEqual([1,.5,0].map(framing),positions.reverse())
})
