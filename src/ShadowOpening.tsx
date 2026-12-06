import { useEffect, useRef, useState } from 'react'

const film = import.meta.env.BASE_URL + 'film/'
const description = 'A shadow figure gathers his hands into a sign, holds it, releases his fingers and lowers his arms. His shoulders turn first, then he lifts his chin toward the left.'

export function ShadowOpening() {
  const player = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [still, setStill] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const video = player.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    // During playback the document follows the film. User input hands control to scroll.
    let raf = 0
    const span = () => Math.max(0, document.documentElement.scrollHeight - innerHeight)
    const follow = () => {
      if (video.paused || video.ended) return
      if (Number.isFinite(video.duration)) window.scrollTo(0, span() * video.currentTime / video.duration)
      raf = requestAnimationFrame(follow)
    }
    const onPlay = () => { cancelAnimationFrame(raf); follow() }
    let scrollControl = false
    const takeControl = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('button')) return
      if (event instanceof KeyboardEvent && !['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key)) return
      scrollControl = true
      video.pause()
    }
    const seek = () => {
      if (!scrollControl || !span() || !Number.isFinite(video.duration)) return
      const position = Math.max(0, Math.min(1, scrollY / span()))
      const time = position * video.duration
      if (Math.abs(time - video.currentTime) > 0.008) video.currentTime = time
      setEnded(position >= 0.999)
    }
    const resume = () => { scrollControl = false; onPlay() }
    const preference = () => {
      scrollControl = false
      video.pause()
      setStill(motion.matches)
      if (!motion.matches) void video.play().catch(() => {})
    }
    const historyMode = history.scrollRestoration
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    video.addEventListener('play', resume)
    window.addEventListener('wheel', takeControl, { passive: true })
    window.addEventListener('touchstart', takeControl, { passive: true })
    window.addEventListener('keydown', takeControl)
    window.addEventListener('scroll', seek, { passive: true })
    motion.addEventListener('change', preference)
    if (!motion.matches) void video.play().catch(() => {})
    return () => {
      cancelAnimationFrame(raf)
      history.scrollRestoration = historyMode
      video.removeEventListener('play', resume)
      window.removeEventListener('wheel', takeControl)
      window.removeEventListener('touchstart', takeControl)
      window.removeEventListener('keydown', takeControl)
      window.removeEventListener('scroll', seek)
      motion.removeEventListener('change', preference)
    }
  }, [])

  const toggle = () => {
    const video = player.current!
    if (playing) { video.pause(); return }
    if (ended || still || video.ended) { video.currentTime = 0; window.scrollTo(0, 0); setEnded(false) }
    setStill(false)
    void video.play().catch(() => setPlaying(false))
  }
  const label = playing ? 'Pause' : ended ? 'Replay' : 'Play'
  return <main className="opening">
    <div className="theatre">
      <div className="screen" role="img" aria-label={description}>
        <video ref={player} muted playsInline preload={still ? 'none' : 'auto'}
          poster={film + 'opening.jpg'} src={film + 'shadow-opening.mp4'}
          aria-hidden="true" onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); setEnded(true) }}
          onError={() => setFailed(true)} />
        {(still || failed) && <img className="still" src={film + 'settled.jpg'} alt="" />}
      </div>
      <footer className="credits">
        <h1>Primordial Shrine</h1>
        {failed ? <span role="status">Showing the final frame</span> :
          <button onClick={toggle} aria-label={label + ' opening film'}>
            <svg viewBox="0 0 20 20" aria-hidden="true">{playing
              ? <path d="M7 4v12m6-12v12" fill="none" stroke="currentColor" strokeWidth="2"/>
              : ended ? <path d="M4 8a6.3 6.3 0 1 1 0 5M4 3v5h5" fill="none" stroke="currentColor" strokeWidth="1.4"/>
              : <path d="M6 3.5 16 10 6 16.5Z" fill="currentColor"/>}</svg>{label}
          </button>}
      </footer>
    </div>
  </main>
}
