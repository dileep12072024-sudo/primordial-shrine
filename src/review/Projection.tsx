import { useEffect, useLayoutEffect, useMemo } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { BufferAttribute, Color, PerspectiveCamera, PlaneGeometry, ShaderMaterial, SRGBColorSpace, Texture } from 'three'
import { framing, opticalCenterZ, projectedVertex } from './relief'

import { buildHandLayers } from './handLayers'
import { contactFrame } from './contact'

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
  uniform sampler2D cleanCloth;
  uniform sampler2D handMask;
  uniform float opening;
  uniform float contactAccent;
  float membership(vec2 uv, float side) {
    float y=1.-uv.y;
    float seam=mix(641.,635.5,smoothstep(.71,.838,y))/1254.;
    return texture2D(handMask,uv).a * smoothstep(-.0006,.0006,side*(uv.x-seam));
  }
  vec2 travel(vec2 uv,float side){
    vec2 p=vec2(uv.x,1.-uv.y)*1254.;
    float reach=(1.-smoothstep(78.,270.,abs(p.x-641.))) * (1.-smoothstep(1080.,1160.,p.y));
    float upper=1.-smoothstep(852.,996.,p.y);
    float thumb=smoothstep(990.,1042.,p.y);
    // Rotate the long digits around their knuckles. The thumbs move mostly across
    // the shirt on a shorter arc. Their contact settles before the upper pads.
    float fingerPhase=mix(opening,max(0.,(opening-.15)/.85),thumb);
    float bend=clamp(fingerPhase+side*.055*sin(3.14159*fingerPhase),0.,1.);
    bend*=.76+.24*bend;
    float splay=(21.+27.*upper-8.*thumb)*reach*bend;
    float down=(4.+19.*upper+4.*thumb)*reach*bend;
    return vec2(side*splay, -down)/1254.;
  }
  void main() {
    vec3 base = texture2D(portrait, portraitUv).rgb;
    // Keep all neighbouring fragments on the same sampling path so texture derivatives
    // stay defined across the silhouette on mobile GPUs.
    if(opening>.00001){
      vec3 composed=texture2D(cleanCloth,portraitUv).rgb;
      for(int j=0;j<2;j++){
        float side=j==0?-1.:1.;
        vec2 sampleUv=portraitUv;
        for(int k=0;k<3;k++)sampleUv=portraitUv-travel(sampleUv,side);
        float alpha=membership(sampleUv,side);
        float shadow=membership(sampleUv+vec2(-.002,.003),side);
        composed*=1.-.13*shadow*opening;
        composed=mix(composed,texture2D(portrait,sampleUv).rgb,alpha);
      }
      base=mix(base,composed,smoothstep(0.,.045,opening));
    }
    // A brief reflected platinum highlight moves across the lit edge at contact.
    vec2 contactUV=portraitUv-vec2(.511,.366);
    float reflection=exp(-dot(contactUV*vec2(21.,32.),contactUV*vec2(21.,32.)));
    float ridge=smoothstep(.09,.55,dot(base,vec3(.2126,.7152,.0722)));
    base+=vec3(.13)*contactAccent*reflection*ridge;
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

interface Props { image: HTMLImageElement; progress: number; onReady: () => void }

function Surface({ image, progress, onReady }: Props) {
  const { camera, size, invalidate } = useThree()
  const { geometry, material, texture, cloth, mask } = useMemo(() => {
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
    const { cloth, mask }=buildHandLayers(image)
    const material = new ShaderMaterial({ uniforms: {portrait:{value:texture},cleanCloth:{value:cloth},handMask:{value:mask},opening:{value:1},contactAccent:{value:0}}, vertexShader, fragmentShader })
    return { geometry, material, texture, cloth, mask }
  }, [image])
  useEffect(() => () => {
    geometry.dispose()
    material.dispose()
    texture.dispose(); cloth.dispose(); mask.dispose()
  }, [geometry, material, texture, cloth, mask])
  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return
    const frame=contactFrame(progress)
    material.uniforms.opening.value=frame.opening
    material.uniforms.contactAccent.value=frame.contact
    const shot = framing(frame.reveal)
    const focusDepth = (1 - frame.reveal) * .31
    const pixelScale = (opticalCenterZ - focusDepth) / opticalCenterZ
    const centerX = (2 * shot.u - 1) * pixelScale
    const centerY = (1 - 2 * shot.imageY) * pixelScale
    camera.position.set(shot.lateral, 0, shot.distance)
    camera.lookAt(0, 0, focusDepth)
    const aspect = size.width / size.height
    const halfHeight = Math.max(shot.height, (.42 + frame.reveal * .49) / aspect)
    camera.fov = 2 * Math.atan(halfHeight * pixelScale / (shot.distance - focusDepth)) * 180 / Math.PI
    camera.updateProjectionMatrix()
    // Shift the crop on the sensor. Moving the camera down to the hands would reveal
    // missing pixels behind the fingers and kink the original plaid at depth boundaries.
    camera.projectionMatrix.elements[8] += centerX / (halfHeight * pixelScale * aspect)
    camera.projectionMatrix.elements[9] += centerY / (halfHeight * pixelScale)
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    invalidate()
  }, [camera, size, progress, invalidate, material])
  useEffect(()=>{const id=requestAnimationFrame(onReady);return ()=>cancelAnimationFrame(id)},[onReady])
  return <mesh geometry={geometry} material={material} dispose={null} />
}

export default function Projection({ image, progress, onReady }: Props) {
  return <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{position:[0, 0, opticalCenterZ], near:.1, far:10}}
    gl={{alpha:false, antialias:true}} fallback={<p className="review-status">WebGL is unavailable on this device.</p>}>
    <color attach="background" args={[new Color(0)]}/>
    <Surface image={image} progress={progress} onReady={onReady}/>
  </Canvas>
}
