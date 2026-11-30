import { useLayoutEffect, useState, type RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { sceneProgress } from './timeline'

gsap.registerPlugin(ScrollTrigger)

export function useScrollTimeline(container: RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0)
  useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = (trigger: ScrollTrigger) => setProgress(sceneProgress(trigger.progress, media.matches))
    const trigger = ScrollTrigger.create({
      trigger: container.current, start: 'top top', end: 'bottom bottom',
      onUpdate: sync, onRefresh: sync,
    })
    const refresh = () => { trigger.refresh(); sync(trigger) }
    refresh()
    media.addEventListener('change', refresh)
    return () => { media.removeEventListener('change', refresh); trigger.kill() }
  }, [container])
  return progress
}
