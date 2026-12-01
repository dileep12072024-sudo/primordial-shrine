import test from 'node:test'
import assert from 'node:assert/strict'
import { samplePose, applyPose } from '../src/choreography.ts'

test('silent rehearsal seeks exactly, waits for the real eye cue, and respects reduced motion', () => {
  const seek = p => samplePose(p, 'silent-rehearsal', false)
  const [start, middle, end, back, reset] = [0, .5, 1, .5, 0].map(seek)
  assert.deepEqual(reset, start)
  assert.deepEqual(back, middle)
  assert.deepEqual(seek(NaN), start)
  assert.deepEqual(seek(2), end)
  assert.deepEqual(samplePose(1, 'waiting', false), start)
  assert.deepEqual(samplePose(1, 'silent-rehearsal', true), start)
  assert.equal(end.eyeEmission, 0)
  assert.equal(samplePose(0, 'voice-ended', false).eyeEmission, 1)
  assert.equal(middle.release, 1)
  assert(middle.armLower > 0 && middle.armLower < 1)
  assert(middle.bodyYaw < 0)
  assert.equal(middle.headLift, 0)
  assert.equal(end.cameraLift, 1)
})

test('adapter writes absolute channel values, including zero when rewound', () => {
  const state = {}
  const rig = Object.fromEntries(['HandRelease','ArmLowering','BodyYaw','HeadLift','CameraLift','EyeEmission'].map(key => ['set'+key, x => { state[key] = x }]))
  applyPose(rig, samplePose(1, 'voice-ended', false))
  assert.equal(state.BodyYaw, -Math.PI / 4)
  applyPose(rig, samplePose(0, 'waiting', false))
  assert(Object.values(state).every(value => value === 0))
})
