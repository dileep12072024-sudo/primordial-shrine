import { useEffect, useLayoutEffect, useMemo } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { BufferAttribute, Color, PerspectiveCamera, PlaneGeometry, ShaderMaterial, SRGBColorSpace, Texture } from 'three'
import { framing, opticalCenterZ, projectedVertex } from './relief'

const vertexShader = `
  attribute vec2 masks;
  varying vec2 portraitUv;
  varying vec2 region;
  void main() {
    portraitUv = uv;
    region = masks;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`
const fragmentShader = `
  uniform sampler2D portrait;
  varying vec2 portraitUv;
  varying vec2 region;
  void main() {
    vec3 base = texture2D(portrait, portraitUv).rgb;
    float level = dot(base, vec3(.2126, .7152, .0722));
    // Preserve the portrait's existing broad key and fine rim direction.
    float shadowGrade = mix(.48, .97, smoothstep(.004, .42, level));
    float facialGrade = mix(1., .58 + .34 * smoothstep(.016, .36, level), region.x);
    float backdrop = mix(smoothstep(.0045, .064, level), 1., region.y);
    float border = min(min(portraitUv.x, 1. - portraitUv.x), min(portraitUv.y, 1. - portraitUv.y));
    float plateEdge = smoothstep(0., .027, border);
    gl_FragColor = vec4(base * shadowGrade * facialGrade * backdrop * plateEdge, 1.);
    #include <colorspace_fragment>
  }
`

function Surface({ image, progress }: {image: HTMLImageElement; progress: number}) {
  const { camera, size, invalidate } = useThree()
  const { geometry, material, texture } = useMemo(() => {
    const geometry = new PlaneGeometry(2, 2, 180, 180)
    const { position, uv } = geometry.attributes
    const masks = new Float32Array(position.count * 2)
    for (let i = 0; i < position.count; i++) {
      const p = projectedVertex(uv.getX(i), uv.getY(i))
      position.setXYZ(i, p.x, p.y, p.z)
      masks[i * 2] = p.face
      masks[i * 2 + 1] = p.subject
    }
    geometry.setAttribute('masks', new BufferAttribute(masks, 2))
    geometry.computeBoundingSphere()
    const texture = new Texture(image)
    texture.colorSpace = SRGBColorSpace
    texture.needsUpdate = true
    const material = new ShaderMaterial({ uniforms: {portrait: {value: texture}}, vertexShader, fragmentShader })
    return { geometry, material, texture }
  }, [image])
  useEffect(() => () => {
    geometry.dispose()
    material.dispose()
    texture.dispose()
  }, [geometry, material, texture])
  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return
    const shot = framing(progress)
    const focusDepth = (1 - progress) * .31
    const pixelScale = (opticalCenterZ - focusDepth) / opticalCenterZ
    const centerX = (2 * shot.u - 1) * pixelScale
    const centerY = (1 - 2 * shot.imageY) * pixelScale
    camera.position.set(shot.lateral, 0, shot.distance)
    camera.lookAt(0, 0, focusDepth)
    const aspect = size.width / size.height
    const halfHeight = Math.max(shot.height, (.42 + progress * .49) / aspect)
    camera.fov = 2 * Math.atan(halfHeight * pixelScale / (shot.distance - focusDepth)) * 180 / Math.PI
    camera.updateProjectionMatrix()
    // Shift the crop on the sensor. Moving the camera down to the hands would reveal
    // missing pixels behind the fingers and kink the original plaid at depth boundaries.
    camera.projectionMatrix.elements[8] += centerX / (halfHeight * pixelScale * aspect)
    camera.projectionMatrix.elements[9] += centerY / (halfHeight * pixelScale)
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    invalidate()
  }, [camera, size, progress, invalidate])
  return <mesh geometry={geometry} material={material} dispose={null} />
}

export default function Projection({ image, progress }: { image: HTMLImageElement; progress: number }) {
  return <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{position:[0, 0, opticalCenterZ], near:.1, far:10}}
    gl={{alpha:false, antialias:true}} fallback={<p className="review-status">WebGL is unavailable on this device.</p>}>
    <color attach="background" args={[new Color(0)]}/>
    <Surface image={image} progress={progress}/>
  </Canvas>
}
