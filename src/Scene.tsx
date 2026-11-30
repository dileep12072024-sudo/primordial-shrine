import { Canvas } from '@react-three/fiber'
import { initialCamera } from './camera'

export default function Scene({ progress }: { progress: number }) {
  return <Canvas frameloop="demand" dpr={[1, 1.5]} camera={initialCamera}
    gl={{ alpha: false, antialias: true }} fallback={<span className="sr">3D rendering unavailable.</span>}>
    <color attach="background" args={['#000000']} />
    <group name="UpperBody" userData={{ progress }} />
  </Canvas>
}
