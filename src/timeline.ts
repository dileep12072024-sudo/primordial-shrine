// The same document position always selects the same frame.
export function sceneProgress(progress: number, reducedMotion: boolean): number {
  if (reducedMotion || !Number.isFinite(progress)) return 0
  return Math.max(0, Math.min(1, progress))
}
