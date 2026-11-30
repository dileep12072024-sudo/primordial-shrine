import type { Vector3Tuple } from 'three'

// Y up; camera looks along -Z. Subject's right projects toward screen left.
export const initialCamera = {
  position: [0, 0, 3] as Vector3Tuple, fov: 32, near: 0.1, far: 30,
}
