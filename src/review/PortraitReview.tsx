import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useScrollTimeline } from '../useScrollTimeline'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Projection from './Projection'
import './review.css'

export default function PortraitReview() {
  const track = useRef<HTMLElement>(null)
  const progress = useScrollTimeline(track)
  const [file, selectFile] = useState<File | null>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [message, setMessage] = useState('')
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useLayoutEffect(() => { ScrollTrigger.refresh() }, [image])
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(mq.matches)
    mq.addEventListener('change', change)
    return () => mq.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    if (!file) return
    setImage(null)
    if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024) {
      setMessage('Choose a PNG, JPEG or WebP image under 20 MB.')
      return
    }
    let active = true
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.src = url
    setMessage('Opening portrait…')
    img.decode().then(() => {
      if (!active) return
      if (img.width !== img.height || img.width > 4096) {
        setMessage('Choose the square primary portrait, up to 4096 pixels wide.')
        return
      }
      setImage(img)
      setMessage('')
      window.scrollTo(0, 0)
    }).catch(() => { if (active) setMessage('The selected image could not be decoded.') })
    return () => { active = false; URL.revokeObjectURL(url) }
  }, [file])
  return <main ref={track} className={image ? 'portrait-track' : 'review-empty'}>
    <section className="review-stage" aria-label="Private reference study">
      {image ? <>
        <div className="review-aperture" data-position={reduced ? 'fixed' : progress.toFixed(4)}
          role="img" aria-label="Front-facing portrait depth study, from chest-level hands to the lowered face">
          <Projection image={image} progress={reduced ? 1 : progress}/>
        </div>
        <details className="review-tools">
          <summary>Portrait study</summary>
          <p>Scroll to study the framing. Estimated depth preserves the front view. Reduced motion holds the full portrait.</p>
          <button onClick={() => { setImage(null); selectFile(null); window.scrollTo(0, 0) }}>Close portrait</button>
        </details>
      </> : <div className="review-picker">
        <h1>Portrait study</h1>
        <p>Open the approved single portrait to review the hands, lighting and camera crop. The image stays in this browser tab.</p>
        <label>Primary portrait<input type="file" accept="image/png,image/jpeg,image/webp"
          onChange={event => selectFile(event.currentTarget.files?.[0] ?? null)} /></label>
        <p role="status">{message}</p>
      </div>}
    </section>
  </main>
}
