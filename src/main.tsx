import { Component, Suspense, lazy, useRef, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { OpeningAudio } from './OpeningAudio'
import { useScrollTimeline } from './useScrollTimeline'
import './style.css'

const Scene = lazy(() => import('./Scene'))
class RendererBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <span className="sr">3D rendering unavailable.</span> : this.props.children }
}

function Shrine() {
  const track = useRef<HTMLElement>(null)
  const progress = useScrollTimeline(track)
  return <main ref={track}>
    <h1 className="sr">Primordial Shrine</h1>
    <div className="frame">
      <RendererBoundary><Suspense fallback={null}><Scene progress={progress} /></Suspense></RendererBoundary>
      <OpeningAudio />
      {import.meta.env.DEV && new URLSearchParams(location.search).has('inspect') &&
        <output className="inspect">Development only · Empty scene · Scroll {progress.toFixed(4)}</output>}
    </div>
  </main>
}
createRoot(document.getElementById('root')!).render(<Shrine />)
