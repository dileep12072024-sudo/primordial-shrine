import { useEffect, useRef, useState } from 'react'
import { assets } from './assets'

export function OpeningAudio() {
  const voice = assets.openingVoice
  const player = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const audio = player.current
    // A blocked autoplay attempt leaves the keyboard-accessible play control available.
    if (audio) void audio.play().catch(() => {})
    return () => audio?.pause()
  }, [voice])
  if (!voice) return null
  async function toggle() {
    const audio = player.current
    if (!audio) return
    if (!audio.paused) return audio.pause()
    try { await audio.play(); setError('') }
    catch { setError('Opening audio could not play.') }
  }
  return <div className="sound">
    <audio ref={player} src={voice.url} preload="none" onPlaying={() => setPlaying(true)}
      onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)} />
    <button onClick={toggle}>{playing ? 'Pause opening voice' : 'Play opening voice'}</button>
    <details><summary>Voice transcript</summary>{voice.transcript}</details>
    <span role="status">{error}</span>
  </div>
}
