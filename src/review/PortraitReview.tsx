import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useScrollTimeline } from '../useScrollTimeline'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { restorePortrait, rememberPortrait, forgetPortrait } from './localPortrait'
const Projection=lazy(()=>import('./Projection'))
import './review.css'

export default function PortraitReview() {
  const track = useRef<HTMLElement>(null)
  const progress = useScrollTimeline(track)
  const [file, selectFile] = useState<File | null>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const persistSelection=useRef(false)
  const [ready,setReady]=useState(false)
  const markReady=useCallback(()=>setReady(true),[])
  const [remember, setRemember] = useState(true)
  const [loading, setLoading] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [message, setMessage] = useState('')
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    let active=true
    restorePortrait().then(saved=>{if(active && saved)selectFile(saved)}).catch(()=>{}).finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[])
  useEffect(()=>{
    if(!playing || !image || !ready || reduced)return
    let raf=0
    const stop=()=>setPlaying(false)
    const visibility=()=>{if(document.hidden)stop()}
    const range=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight)
    const start=performance.now(), duration=4900
    const step=(now:number)=>{
      const t=Math.min(1,(now-start)/duration)
      window.scrollTo(0,Math.round(t*range()))
      if(t<1)raf=requestAnimationFrame(step)
      else stop()
    }
    raf=requestAnimationFrame(step)
    const interrupt=(ev:Event)=>{if(!(ev.target instanceof Element && ev.target.closest('details,button,input')))stop()}
    const events=['wheel','touchstart','keydown']
    events.forEach(event=>window.addEventListener(event,interrupt,{passive:true}))
    document.addEventListener('visibilitychange',visibility)
    return ()=>{cancelAnimationFrame(raf);events.forEach(event=>window.removeEventListener(event,interrupt));document.removeEventListener('visibilitychange',visibility)}
  },[playing,image,ready,reduced])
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
    setReady(false)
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
      if(persistSelection.current)void rememberPortrait(file).catch(()=>setMessage('This browser could not remember the image.'))
      persistSelection.current=false
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches && new URLSearchParams(location.search).get('play')!=='manual')setPlaying(true)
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
          <Suspense fallback={<p className="review-status" role="status">Preparing the hand sequence…</p>}><Projection image={image} progress={reduced ? 1 : progress} onReady={markReady}/></Suspense>
        </div>
        {!reduced && <button className="play-gesture" onClick={()=>{if(playing)setPlaying(false);else{window.scrollTo(0,0);setPlaying(true)}}}>{playing?'Pause':'Replay gesture'}</button>}
        <details className="review-tools">
          <summary>Portrait study</summary>
          <p>Scroll to bring the fingers together and reveal the bowed head. Reduced motion holds the joined pose. Closing clears the saved portrait.</p>
          <button onClick={() => { setPlaying(false); setImage(null); selectFile(null); void forgetPortrait().catch(()=>{}); window.scrollTo(0, 0) }}>Close portrait</button>
        </details>
      </> : <div className="review-picker">
        <h1>Primordial Shrine</h1>
        <p>Choose the single portrait. The fingertips close, then the camera draws back. The image stays on this device.</p>
        <label>Primary portrait<input type="file" accept="image/png,image/jpeg,image/webp"
          disabled={loading} onChange={event => {const f=event.currentTarget.files?.[0];if(f){persistSelection.current=remember;selectFile(f)}}} /></label>
        <label className="remember-portrait"><input type="checkbox" checked={remember} onChange={ev=>setRemember(ev.target.checked)} />Remember on this device for refresh</label>
        <p role="status">{message}</p>
      </div>}
    </section>
  </main>
}
