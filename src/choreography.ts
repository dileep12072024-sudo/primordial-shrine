// Rig-space values for a +Z-facing character; negative yaw turns toward screen left.
export interface ShrinePose {
  release: number
  armLower: number
  bodyYaw: number
  headLift: number
  cameraLift: number
  eyeEmission: number
}

export type OpeningCue = 'waiting' | 'voice-ended' | 'silent-rehearsal'

function interval(position: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (position - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

// Pure sampling lets a future approved rig seek backwards without integrating deltas.
export function samplePose(progress: number, cue: OpeningCue, reducedMotion: boolean): ShrinePose {
  const ready = cue !== 'waiting' && !reducedMotion
  const t = ready && Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0
  return {
    release: interval(t, 0, 0.27),
    armLower: interval(t, 0.16, 0.55),
    bodyYaw: -Math.PI * 0.25 * interval(t, 0.39, 0.82),
    headLift: interval(t, 0.64, 0.96),
    cameraLift: interval(t, 0.67, 1),
    eyeEmission: cue === 'voice-ended' ? 1 : 0,
  }
}

// Rig adapters own bind-pose correction and native joint axes. Apply absolute transforms.
export interface ShrineRig {
  setHandRelease(weight: number): void
  setArmLowering(weight: number): void
  setBodyYaw(radians: number): void
  setHeadLift(weight: number): void
  setCameraLift(weight: number): void
  setEyeEmission(weight: number): void
}

export function applyPose(rig: ShrineRig, pose: ShrinePose) {
  rig.setHandRelease(pose.release)
  rig.setArmLowering(pose.armLower)
  rig.setBodyYaw(pose.bodyYaw)
  rig.setHeadLift(pose.headLift)
  rig.setCameraLift(pose.cameraLift)
  rig.setEyeEmission(pose.eyeEmission)
}
